"""HepatoScan DenseNet121 FastAPI + Gradio inference service for HF ZeroGPU Spaces.

Serves hepatoscan_densenet121_best.keras via FastAPI (GET /health, POST /predict)
with exact DenseNet121 preprocessing and Grad-CAM extraction running on CPU,
mounted alongside a minimal Gradio status page with a @spaces.GPU no-op check
so Hugging Face ZeroGPU Space validation passes without consuming GPU quota.
"""

from __future__ import annotations

import os

# Must be set before importing TensorFlow so TF stays strictly on CPU and
# never conflicts with Hugging Face ZeroGPU CUDA attach/detach cycles.
os.environ["CUDA_VISIBLE_DEVICES"] = "-1"
os.environ["HOME"] = "/tmp"
os.environ.setdefault("KERAS_HOME", "/tmp/.keras")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
os.environ["TF_ENABLE_ONEDNN_OPTS"] = "0"

import base64  # noqa: E402
import io  # noqa: E402
from contextlib import asynccontextmanager  # noqa: E402
from pathlib import Path  # noqa: E402
from typing import Any  # noqa: E402

import gradio as gr  # noqa: E402
import numpy as np  # noqa: E402
import tensorflow as tf  # noqa: E402
import uvicorn  # noqa: E402
from fastapi import FastAPI, File, Header, HTTPException, UploadFile  # noqa: E402
from fastapi.middleware.cors import CORSMiddleware  # noqa: E402
from PIL import Image, UnidentifiedImageError  # noqa: E402

try:
    import spaces
except ImportError:
    class _SpacesFallback:
        """No-op fallback for local runs where the HF spaces package is absent."""

        @staticmethod
        def GPU(*args: Any, **kwargs: Any):
            if len(args) == 1 and callable(args[0]) and not kwargs:
                return args[0]

            def _decorator(fn: Any) -> Any:
                return fn

            return _decorator

    spaces = _SpacesFallback()  # type: ignore[assignment]

# Exact alphabetical class order produced by sorted(eda_df["class_name"].unique())
# in HepatoScan.ipynb (indices 0..4).
CLASS_NAMES: list[str] = [
    "Angiosarcoma",
    "Cholangiocarcinoma",
    "Healthy",
    "Hemangioma",
    "Hepatocellular Carcinoma",
]

IMG_SIZE = (224, 224)
LAST_CONV_NAME = "conv5_block16_concat"

_BASE_DIR = Path(__file__).resolve().parent
_LOCAL_MODEL_PATH = _BASE_DIR / "hepatoscan_densenet121_best.keras"
_PARENT_MODEL_PATH = _BASE_DIR.parent / "model" / "hepatoscan_densenet121_best.keras"
DEFAULT_MODEL_PATH = _LOCAL_MODEL_PATH if _LOCAL_MODEL_PATH.exists() else _PARENT_MODEL_PATH
MODEL_PATH = Path(os.environ.get("MODEL_PATH", str(DEFAULT_MODEL_PATH)))
API_KEY = os.environ.get("INFERENCE_API_KEY", "").strip()

_state: dict[str, Any] = {
    "model": None,
    "conv_extractor": None,
    "tail_layers": [],
}


def _build_gradcam_parts(
    keras_model: tf.keras.Model,
) -> tuple[tf.keras.Model | None, list[Any]]:
    """Split model into (conv_extractor up to conv5_block16_concat, post-conv tail)."""
    backbone = None
    backbone_idx = -1
    for idx, layer in enumerate(keras_model.layers):
        if layer.name == "densenet121" or isinstance(layer, tf.keras.Model):
            backbone = layer
            backbone_idx = idx
            break

    if backbone is None:
        return None, []

    target_idx = -1
    for idx, layer in enumerate(backbone.layers):
        if layer.name == LAST_CONV_NAME:
            target_idx = idx
            break
    if target_idx == -1:
        for idx in range(len(backbone.layers) - 1, -1, -1):
            out_shape = getattr(backbone.layers[idx], "output_shape", None)
            if isinstance(out_shape, tuple) and len(out_shape) == 4:
                target_idx = idx
                break

    if target_idx == -1:
        return None, []

    target_conv = backbone.layers[target_idx]
    conv_extractor = tf.keras.models.Model(
        inputs=backbone.input,
        outputs=target_conv.output,
    )
    tail_layers = list(backbone.layers[target_idx + 1 :]) + list(
        keras_model.layers[backbone_idx + 1 :]
    )
    return conv_extractor, tail_layers


def _preprocess_bytes(raw_bytes: bytes) -> np.ndarray:
    """Apply exact training preprocessing: RGB -> 224x224 bilinear -> DenseNet121 preprocess_input."""
    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            rgb = img.convert("RGB").resize(IMG_SIZE, Image.Resampling.BILINEAR)
            arr = np.asarray(rgb, dtype=np.float32)
    except (UnidentifiedImageError, OSError) as exc:
        raise HTTPException(status_code=400, detail=f"Invalid image file: {exc}") from exc

    batch = np.expand_dims(arr, axis=0)
    processed = tf.keras.applications.densenet.preprocess_input(batch)
    return np.asarray(processed, dtype=np.float32)


def _jet_heatmap_data_url(cam_224: np.ndarray) -> str:
    """Convert normalized [0, 1] 224x224 Grad-CAM array to a Jet PNG data URL."""
    v = np.clip(cam_224, 0.0, 1.0)
    r = np.clip(1.5 - np.abs(4.0 * v - 3.0), 0.0, 1.0)
    g = np.clip(1.5 - np.abs(4.0 * v - 2.0), 0.0, 1.0)
    b = np.clip(1.5 - np.abs(4.0 * v - 1.0), 0.0, 1.0)

    mask = np.clip((v - 0.08) / 0.22, 0.0, 1.0)
    rgb = np.stack([r * mask, g * mask, b * mask], axis=-1)
    rgb_u8 = (rgb * 255.0).astype(np.uint8)

    buf = io.BytesIO()
    Image.fromarray(rgb_u8, mode="RGB").save(buf, format="PNG", optimize=True)
    encoded = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


def _extract_focus(cam_224: np.ndarray) -> dict[str, float]:
    """Compute normalized activation center, spread radius, and peak intensity."""
    peak = float(cam_224.max())
    if peak <= 1e-6:
        return {"x": 0.5, "y": 0.5, "radius": 0.25, "intensity": 0.35}

    hot = np.where(cam_224 >= 0.55 * peak, cam_224, 0.0)
    total = float(hot.sum())
    if total <= 1e-6:
        idx = int(np.argmax(cam_224))
        py, px = divmod(idx, cam_224.shape[1])
        return {
            "x": round(px / cam_224.shape[1], 3),
            "y": round(py / cam_224.shape[0], 3),
            "radius": 0.2,
            "intensity": round(min(1.0, peak), 3),
        }

    ys, xs = np.indices(cam_224.shape)
    cx = float((xs * hot).sum() / total) / cam_224.shape[1]
    cy = float((ys * hot).sum() / total) / cam_224.shape[0]
    area_frac = float(np.mean(cam_224 >= 0.55 * peak))
    radius = float(np.clip(np.sqrt(area_frac / np.pi) * 1.4, 0.12, 0.42))
    return {
        "x": round(cx, 3),
        "y": round(cy, 3),
        "radius": round(radius, 3),
        "intensity": round(min(1.0, max(0.35, peak)), 3),
    }


def _predict_and_gradcam(prep_batch: np.ndarray) -> dict[str, Any]:
    """Run backbone forward pass outside GradientTape, then differentiate tail only."""
    model: tf.keras.Model | None = _state["model"]
    conv_extractor: tf.keras.Model | None = _state["conv_extractor"]
    tail_layers: list[Any] = _state["tail_layers"]

    if model is None:
        raise HTTPException(status_code=503, detail="Model is not loaded.")

    cam_224: np.ndarray | None = None

    if conv_extractor is not None and tail_layers:
        prep_tensor = tf.convert_to_tensor(prep_batch, dtype=tf.float32)
        conv_maps = conv_extractor(prep_tensor, training=False)

        with tf.GradientTape() as tape:
            tape.watch(conv_maps)
            x = conv_maps
            for layer in tail_layers:
                try:
                    x = layer(x, training=False)
                except TypeError:
                    x = layer(x)
            preds = x
            pred_idx = tf.argmax(preds[0])
            score = preds[:, pred_idx]

        grads = tape.gradient(score, conv_maps)
        if grads is not None:
            weights = tf.reduce_mean(grads, axis=(0, 1, 2))
            conv_np = conv_maps[0].numpy()
            weights_np = weights.numpy()
            cam = np.sum(conv_np * weights_np[None, None, :], axis=-1)
            cam = np.maximum(cam, 0.0)
            if cam.max() > 0:
                cam = cam / cam.max()
            cam_224 = tf.image.resize(cam[..., None], IMG_SIZE).numpy()[..., 0]
        probs = preds[0].numpy().astype(float)
    else:
        probs = model(tf.convert_to_tensor(prep_batch, dtype=tf.float32), training=False)[0].numpy().astype(float)

    top_idx = int(np.argmax(probs))
    predicted_class = CLASS_NAMES[top_idx]
    confidence = round(float(probs[top_idx]), 4)
    probabilities = {
        name: round(float(probs[i]), 4) for i, name in enumerate(CLASS_NAMES)
    }

    payload: dict[str, Any] = {
        "predicted_class": predicted_class,
        "confidence": confidence,
        "probabilities": probabilities,
        "gradcam": _jet_heatmap_data_url(cam_224) if cam_224 is not None else None,
    }
    if cam_224 is not None:
        payload["gradcam_focus"] = _extract_focus(cam_224)
    return payload


@asynccontextmanager
async def lifespan(_app: FastAPI):
    if not MODEL_PATH.exists():
        raise RuntimeError(f"Model file not found at {MODEL_PATH}")

    keras_model = tf.keras.models.load_model(str(MODEL_PATH), compile=False)
    conv_extractor, tail_layers = _build_gradcam_parts(keras_model)

    _state["model"] = keras_model
    _state["conv_extractor"] = conv_extractor
    _state["tail_layers"] = tail_layers

    # Run a full dummy 224x224 forward + Grad-CAM warmup pass once at startup
    dummy = np.zeros((1, IMG_SIZE[0], IMG_SIZE[1], 3), dtype=np.float32)
    _ = _predict_and_gradcam(dummy)

    yield

    _state["model"] = None
    _state["conv_extractor"] = None
    _state["tail_layers"] = []


app = FastAPI(
    title="HepatoScan DenseNet121 Inference Service",
    version="1.4.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "version": app.version,
        "model_loaded": _state["model"] is not None,
        "gradcam_ready": _state["conv_extractor"] is not None,
        "model_path": str(MODEL_PATH),
        "classes": CLASS_NAMES,
    }


@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    if API_KEY:
        expected = f"Bearer {API_KEY}"
        if authorization != expected:
            raise HTTPException(status_code=401, detail="Invalid or missing API key.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    prep_batch = _preprocess_bytes(raw_bytes)
    return _predict_and_gradcam(prep_batch)


@spaces.GPU
def _zerogpu_noop_check() -> str:
    """Minimal ZeroGPU-decorated no-op for HF Space startup validation."""
    loaded = _state["model"] is not None
    return (
        "Service online. DenseNet121 model loaded on CPU; /predict and /health are ready."
        if loaded
        else "Service starting. Model initialization in progress."
    )


with gr.Blocks(title="HepatoScan DenseNet121 Inference API") as demo:
    gr.Markdown(
        "# HepatoScan DenseNet121 Inference API\n"
        "CPU-backed DenseNet121 + Grad-CAM screening service for 2D liver MRI scans.\n\n"
        "- **Health Check:** `GET /health`\n"
        "- **Inference Endpoint:** `POST /predict` (multipart form field `file`)\n"
        "- **Classes:** Angiosarcoma, Cholangiocarcinoma, Healthy, Hemangioma, Hepatocellular Carcinoma"
    )
    status_btn = gr.Button("Check Service Status")
    status_out = gr.Textbox(label="Status", interactive=False)
    status_btn.click(fn=_zerogpu_noop_check, inputs=[], outputs=status_out)

app = gr.mount_gradio_app(app, demo, path="/", ssr_mode=False)


if __name__ == "__main__":
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.environ.get("GRADIO_SERVER_PORT", "7860")),
    )
