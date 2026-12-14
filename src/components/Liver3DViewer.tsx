"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject, type ElementRef } from "react";
import * as THREE from "three";
import { Layers, RotateCcw } from "lucide-react";
import { PulseButton } from "@/components/ui/PulseButton";

type PartName = "Right Lobe" | "Left Lobe" | "Caudate Lobe" | "Gallbladder" | "Portal Vein" | "Hepatic Artery";

const PART_INFO: Record<PartName, string> = {
  "Right Lobe": "Largest lobe, Couinaud segments V-VIII",
  "Left Lobe": "Tapering anterior lobe, segments II-III",
  "Caudate Lobe": "Posterior segment I with independent drainage",
  Gallbladder: "Bile storage reservoir on the visceral surface",
  "Portal Vein": "Brings roughly 75% of hepatic blood inflow",
  "Hepatic Artery": "Oxygenated supply feeding arterial-phase enhancement",
};

/** Builds an organic lobe by displacing a unit sphere with smooth low-frequency noise. */
function makeLobe(rx: number, ry: number, rz: number, seed: number): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 72, 48);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const n =
      Math.sin(v.x * 2.1 + seed) * 0.05 +
      Math.cos(v.y * 2.7 + seed * 1.3) * 0.04 +
      Math.sin(v.z * 3.1 + seed * 0.7) * 0.035;
    const y = v.y < 0 ? v.y * 0.62 : v.y; // flattened visceral underside
    pos.setXYZ(i, v.x * (1 + n) * rx, y * (1 + n) * ry, v.z * (1 + n) * rz);
  }
  g.computeVertexNormals();
  return g;
}

function makeTube(points: [number, number, number][], radius: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, 48, radius, 12, false);
}

interface PartProps {
  name: PartName;
  geometry: THREE.BufferGeometry;
  color: string;
  emissive: string;
  baseGlow: number;
  roughness?: number;
  opacity?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  hoverRef: MutableRefObject<PartName | null>;
  onHover: (name: PartName | null) => void;
}

function Part({
  name,
  geometry,
  color,
  emissive,
  baseGlow,
  roughness = 0.42,
  opacity = 1,
  position,
  rotation,
  hoverRef,
  onHover,
}: PartProps) {
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((_, delta) => {
    const m = matRef.current;
    if (!m) return;
    const target = hoverRef.current === name ? baseGlow + 0.85 : baseGlow;
    m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, target, 8, delta);
  });

  return (
    <mesh
      geometry={geometry}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        hoverRef.current = name;
        onHover(name);
      }}
      onPointerOut={() => {
        if (hoverRef.current === name) {
          hoverRef.current = null;
          onHover(null);
        }
      }}
    >
      <meshPhysicalMaterial
        ref={matRef}
        color={color}
        emissive={emissive}
        emissiveIntensity={baseGlow}
        roughness={roughness}
        clearcoat={0.55}
        clearcoatRoughness={0.3}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

function LiverModel({
  hoverRef,
  onHover,
}: {
  hoverRef: MutableRefObject<PartName | null>;
  onHover: (name: PartName | null) => void;
}) {
  const geos = useMemo(
    () => ({
      right: makeLobe(1.55, 0.95, 1.05, 0.4),
      left: makeLobe(1.1, 0.62, 0.85, 2.1),
      caudate: makeLobe(0.36, 0.3, 0.34, 4.2),
      gallbladder: makeLobe(0.2, 0.4, 0.2, 5.5),
      portal: makeTube(
        [
          [0.15, -0.95, 0.55],
          [0.12, -0.5, 0.78],
          [0.1, -0.1, 0.82],
          [-0.7, 0.15, 0.85],
          [-1.7, 0.28, 0.55],
        ],
        0.075
      ),
      portalLeft: makeTube(
        [
          [0.1, -0.1, 0.82],
          [0.8, 0.2, 0.75],
          [1.7, 0.3, 0.5],
        ],
        0.06
      ),
      artery: makeTube(
        [
          [0.3, -0.95, 0.5],
          [0.3, -0.45, 0.8],
          [0.35, -0.05, 0.86],
          [-0.55, 0.3, 0.86],
          [-1.4, 0.42, 0.6],
        ],
        0.04
      ),
      arteryLeft: makeTube(
        [
          [0.35, -0.05, 0.86],
          [1.0, 0.32, 0.72],
          [1.55, 0.42, 0.5],
        ],
        0.034
      ),
    }),
    []
  );

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  const common = { hoverRef, onHover };

  return (
    <group rotation={[0.18, 0, 0]}>
      <Part name="Right Lobe" geometry={geos.right} color="#E96D68" emissive="#FB90A2" baseGlow={0.1} opacity={0.94} position={[-0.9, 0, 0]} {...common} />
      <Part name="Left Lobe" geometry={geos.left} color="#EC7774" emissive="#FB90A2" baseGlow={0.1} opacity={0.94} position={[1.3, 0.1, 0.05]} rotation={[0, 0, -0.14]} {...common} />
      <Part name="Caudate Lobe" geometry={geos.caudate} color="#CE5259" emissive="#FB90A2" baseGlow={0.12} position={[0.2, 0.22, -0.7]} {...common} />
      <Part name="Gallbladder" geometry={geos.gallbladder} color="#26B05D" emissive="#16803C" baseGlow={0.22} roughness={0.25} position={[-0.45, -0.62, 0.72]} rotation={[0.3, 0, 0.35]} {...common} />
      <Part name="Portal Vein" geometry={geos.portal} color="#1D4ED8" emissive="#3B82F6" baseGlow={0.5} roughness={0.3} {...common} />
      <Part name="Portal Vein" geometry={geos.portalLeft} color="#1D4ED8" emissive="#3B82F6" baseGlow={0.5} roughness={0.3} {...common} />
      <Part name="Hepatic Artery" geometry={geos.artery} color="#D92648" emissive="#FF5270" baseGlow={0.55} roughness={0.3} {...common} />
      <Part name="Hepatic Artery" geometry={geos.arteryLeft} color="#D92648" emissive="#FF5270" baseGlow={0.55} roughness={0.3} {...common} />
    </group>
  );
}

/** Translucent axial MRI plane textured with a real trained-dataset slice. */
function ScanPlane({ visible, height }: { visible: boolean; height: number }) {
  const texture = useTexture("/images/scan_healthy.png");
  const group = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const edgeMat = useRef<THREE.LineBasicMaterial>(null);

  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.PlaneGeometry(4.6, 4.6)), []);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);

  useEffect(() => () => edges.dispose(), [edges]);

  useFrame((_, delta) => {
    const g = group.current;
    const m = matRef.current;
    const e = edgeMat.current;
    if (!g || !m || !e) return;
    g.position.y = THREE.MathUtils.damp(g.position.y, height, 7, delta);
    m.opacity = THREE.MathUtils.damp(m.opacity, visible ? 0.62 : 0, 8, delta);
    e.opacity = m.opacity * 1.4;
    g.visible = m.opacity > 0.01;
  });

  return (
    <group ref={group} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <planeGeometry args={[4.6, 4.6]} />
        <meshBasicMaterial
          ref={matRef}
          map={texture}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial ref={edgeMat} color="#FB90A2" transparent opacity={0} />
      </lineSegments>
    </group>
  );
}

/** Slow idle bob applied to the whole model, frame-rate independent. */
function Float({ animate, children }: { animate: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!animate || !ref.current) return;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.06;
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * Interactive 3D WebGL liver viewport: stylised dual-lobe hepatic mesh with
 * glowing vasculature and an optional translucent axial MRI plane. Orbit,
 * zoom and hover; damped controls; static under prefers-reduced-motion.
 */
export default function Liver3DViewer() {
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState<PartName | null>(null);
  const [showPlane, setShowPlane] = useState(true);
  const [planeHeight, setPlaneHeight] = useState(0);
  const [lost, setLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [inView, setInView] = useState(true);
  const hoverRef = useRef<PartName | null>(null);
  const controlsRef = useRef<ElementRef<typeof OrbitControls>>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const animate = reduced === false;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div
        ref={wrapRef}
        className="relative h-[28rem] overflow-hidden rounded-[1.6rem] border border-line bg-[radial-gradient(circle_at_50%_40%,#ffffff_0%,#FAF5EE_62%,#F2E8DA_100%)] sm:h-[32rem]"
      >
        {reduced !== null && !lost && (
          <Canvas
            key={canvasKey}
            dpr={[1, 2]}
            camera={{ position: [0, 1.7, 6.8], fov: 42 }}
            frameloop={!animate ? "demand" : inView ? "always" : "never"}
            gl={{ alpha: true, antialias: true }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setLost(true);
              });
            }}
          >
            <hemisphereLight args={["#ffffff", "#F2E8DA", 0.9]} />
            <directionalLight position={[4, 6, 5]} intensity={1.6} color="#ffffff" />
            <directionalLight position={[-5, 2, -3]} intensity={0.7} color="#FB90A2" />
            <pointLight position={[0, -3, 3]} intensity={12} color="#ffffff" distance={12} />

            <Float animate={animate}>
              <LiverModel hoverRef={hoverRef} onHover={setHovered} />
              <Suspense fallback={null}>
                <ScanPlane visible={showPlane} height={planeHeight} />
              </Suspense>
            </Float>

            <OrbitControls
              ref={controlsRef}
              enableDamping
              dampingFactor={0.08}
              enablePan={false}
              minDistance={4}
              maxDistance={11}
              minPolarAngle={0.35}
              maxPolarAngle={Math.PI - 0.5}
              autoRotate={animate}
              autoRotateSpeed={0.9}
            />
          </Canvas>
        )}

        {lost && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="max-w-sm text-sm font-medium text-ink/75">
              The 3D graphics context was lost. This can happen when the GPU is busy or the tab was backgrounded.
            </p>
            <PulseButton
              variant="plumeria"
              onClick={() => {
                setLost(false);
                setCanvasKey((k) => k + 1);
              }}
            >
              Reload 3D view
            </PulseButton>
          </div>
        )}

        <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-line bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-garden shadow-sm">
          Drag to orbit / scroll to zoom
        </div>
      </div>

      <aside className="card flex flex-col gap-5 p-6" aria-live="polite">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-garden">Hovered structure</p>
          <h3 className="mt-2 min-h-[2.6rem] text-3xl font-semibold leading-tight text-garden">
            {hovered ?? "Point at the model"}
          </h3>
          <p className="mt-2 min-h-[3rem] text-sm leading-relaxed text-ink/75">
            {hovered ? PART_INFO[hovered] : "Hover the lobes, vessels or gallbladder to highlight them and read their role."}
          </p>
        </div>

        <div className="space-y-3 border-t border-line pt-5">
          <PulseButton
            variant={showPlane ? "plumeria" : "surface"}
            className="w-full"
            onClick={() => setShowPlane((s) => !s)}
            aria-pressed={showPlane}
          >
            <Layers className="h-4 w-4" aria-hidden />
            Axial MRI plane {showPlane ? "on" : "off"}
          </PulseButton>

          <div>
            <label htmlFor="plane-height" className="text-sm font-semibold text-ink/80">
              Slice position
            </label>
            <input
              id="plane-height"
              type="range"
              min={-1.1}
              max={1.1}
              step={0.01}
              value={planeHeight}
              onChange={(e) => setPlaneHeight(Number(e.target.value))}
              disabled={!showPlane}
              className="mt-2 h-8 w-full accent-[#1F5129] disabled:opacity-40"
            />
          </div>

          <PulseButton variant="surface" className="w-full" onClick={() => controlsRef.current?.reset()}>
            <RotateCcw className="h-4 w-4" aria-hidden /> Reset view
          </PulseButton>
        </div>

        <p className="text-xs leading-relaxed text-ink/55">
          Stylised educational model. The scan plane shows a real healthy slice from the training dataset and does not
          represent a specific patient.
        </p>
      </aside>
    </div>
  );
}
