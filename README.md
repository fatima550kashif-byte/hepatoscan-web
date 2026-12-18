# HepatoScan — Explainable AI for 2D Liver MRI Clinical Triage

**Live Web App:** https://hepatoscan-web-chi.vercel.app  
**Live Inference API (Hugging Face Spaces):** https://fatoomi-hepatoscan-api.hf.space/health  
**Author:** Fatima Kashif (SAP ID: `70177832`) — BS Robotics & Artificial Intelligence (Section A), University of Lahore  
**Course:** Introduction to Artificial Intelligence (Semester 5)

> **Clinical Disclaimer:** HepatoScan is an academic clinical decision-support and triage prototype. It is **not** a certified medical device and must not replace diagnosis by a qualified radiologist or hepatologist.

---

## 1. Project Overview

HepatoScan screens 2D axial liver MRI slices across **five clinical classes** (**Angiosarcoma**, **Cholangiocarcinoma**, **Healthy**, **Hemangioma**, and **Hepatocellular Carcinoma**) using a fine-tuned **DenseNet121** convolutional neural network paired with real-time **Grad-CAM** visual heatmaps. Clinicians and evaluators can upload scans, inspect class probabilities and triage urgency (`high` vs. `normal`), add clinical notes, and review persisted case histories backed by MongoDB Atlas.

### Evaluator Demo Credentials (Live Production)
| Field | Value |
| :--- | :--- |
| **Live URL** | https://hepatoscan-web-chi.vercel.app/login |
| **Email** | `evaluatorAI@hepatoscan.demo` |
| **Password** | `12345678` |

*(Pre-populated with saved liver MRI scans in **History** so all pages can be inspected immediately. You may also register a new account at `/signup`.)*

---

## 2. Application Screenshots

| Landing Page (`/`) | Live DenseNet121 Grad-CAM Triage (`/triage`) |
| :---: | :---: |
| ![Landing Page](docs/screenshots/01_landing.png) | ![Live Grad-CAM Triage](docs/screenshots/03_triage_live_gradcam.png) |

| Persisted Case History (`/scans`) | Mobile Responsive Layout (`360px`) |
| :---: | :---: |
| ![Scan History](docs/screenshots/05_history_persisted.png) | ![Mobile View](docs/screenshots/07_mobile_360px.jpg) |

---

## 3. System Architecture

```mermaid
flowchart LR
    U[Browser / Mobile Client] -->|HTTPS| V[Next.js 15 App Router on Vercel]
    V -->|HttpOnly Cookie Auth & Mongoose ODM| DB[(MongoDB Atlas\nusers & scans)]
    V -->|Multipart Image POST /predict\n60s Timeout| HF[FastAPI + Gradio Inference Service\nHugging Face Spaces]
    HF -->|DenseNet121 + Grad-CAM| V
    V -->|Probabilities + Heatmap + Urgency| U
```

### Technology Stack
* **Frontend & BFF API:** Next.js 15 (App Router, TypeScript, Tailwind CSS) deployed on **Vercel**
* **Database & Auth:** **MongoDB Atlas** (`mongoose@9.13.6`), `bcryptjs` password hashing, signed `HttpOnly` session cookies
* **AI Inference Microservice:** Python **FastAPI + Gradio**, TensorFlow/Keras (`DenseNet121`), OpenCV/Pillow Grad-CAM overlay hosted on **Hugging Face Spaces** (`v1.4.0`)

---

## 4. Dataset, AI Pipeline & Evaluation Metrics

* **Dataset:** 11,992 curated 2D axial liver MRI slices (`256 x 256 px`) balanced across 5 classes (70% train / 15% validation / 15% held-out test = 1,799 test images):
  * Cholangiocarcinoma: 2,512 (20.95%) | Healthy: 2,400 (20.01%) | Angiosarcoma: 2,376 (19.81%) | Hemangioma: 2,376 (19.81%) | Hepatocellular Carcinoma: 2,328 (19.41%)
* **Model:** Transfer-learned **DenseNet121** (`224 x 224` input, ImageNet backbone) fine-tuned with categorical cross-entropy and Grad-CAM extracted from the final convolutional block (`conv5_block16_concat`).
* **Held-Out Test Performance (1,799 images):** Precision `1.00`, Recall `1.00`, Macro F1 `1.00`, Accuracy `100.0%`.
* **Live Production Evaluation (`scripts/run_ai_eval.mjs`):** **5/5 (100.00%)** class accuracy against live Hugging Face `/predict`, average end-to-end inference latency **1,993 ms**.

| Test Confusion Matrix | Training & Validation Curves | Grad-CAM Class Samples |
| :---: | :---: | :---: |
| ![Confusion Matrix](docs/screenshots/04_test_confusion_matrix.png) | ![Training Curves](docs/screenshots/05_training_curves.png) | ![Grad-CAM Samples](docs/screenshots/06_gradcam_samples.png) |

> **Honest Limitation:** Near-perfect accuracy on curated benchmark slices can reflect intra-dataset slice similarity and standardized acquisition conditions. External multi-center, patient-level clinical validation is required before real hospital deployment.

---

## 5. Documentation & Verification Evidence (`/docs`)

* [System Design Document (Architecture, Schemas, API Contract)](docs/DESIGN_DOC.md)
* [Live Automated API Test Report](docs/API_TEST_REPORT.md)
* [AI Model Evaluation & Failure Analysis Report](docs/AI_EVALUATION_REPORT.md)
* [Functional, Cross-Device & Security Verification Report](docs/FUNCTIONAL_TEST_REPORT.md)
* [AI Tool Usage Declaration](docs/AI_USAGE_DECLARATION.md)

---

## 6. Local Setup Instructions

```bash
# 1. Clone repository
git clone [https://github.com/fatima550kashif-byte/hepatoscan-web.git](https://github.com/fatima550kashif-byte/hepatoscan-web.git)
cd hepatoscan-web

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Fill in MONGODB_URI, SESSION_SECRET, INFERENCE_API_URL, and INFERENCE_TIMEOUT_MS=60000

# 4. Run development server
npm run dev
```

Open http://localhost:3000 in your browser. To run the automated live API and AI verification suites:

```bash
node scripts/run_api_tests.mjs
node scripts/run_ai_eval.mjs
```