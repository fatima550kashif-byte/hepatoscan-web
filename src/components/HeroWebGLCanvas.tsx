"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";

const GARDEN = "#1F5129";
const PLUMERIA = "#FB90A2";

interface PointerState {
  x: number;
  y: number;
  tx: number;
  ty: number;
}

interface FieldProps {
  pointer: MutableRefObject<PointerState>;
  animate: boolean;
}

/** Soft particle cloud with vertex-shader drift and cursor ripple displacement. */
function ParticleField({ pointer, animate }: FieldProps) {
  const dpr = useThree((s) => s.viewport.dpr);

  const { geometry, material } = useMemo(() => {
    const count = 650;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const mixes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 17;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      scales[i] = 0.5 + Math.random() * 1.6;
      mixes[i] = Math.random() > 0.5 ? 1 : 0;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    g.setAttribute("aMix", new THREE.BufferAttribute(mixes, 1));

    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPixelRatio: { value: 1 },
        uColorA: { value: new THREE.Color(GARDEN) },
        uColorB: { value: new THREE.Color(PLUMERIA) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec2 uPointer;
        uniform float uPixelRatio;
        attribute float aScale;
        attribute float aMix;
        varying float vMix;
        void main() {
          vec3 p = position;
          p.y += sin(uTime * 0.4 + p.x * 0.6 + p.z * 0.3) * 0.25;
          p.x += cos(uTime * 0.3 + p.y * 0.5) * 0.15;
          vec2 d = p.xy - uPointer * vec2(7.5, 4.2);
          float dist = length(d);
          float push = smoothstep(2.8, 0.0, dist);
          p.xy += normalize(d + 0.0001) * push * 0.9;
          p.z += push * 0.9;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aScale * uPixelRatio * (20.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
          vMix = aMix;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vMix;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.12, d) * 0.42;
          gl_FragColor = vec4(mix(uColorA, uColorB, vMix), a);
          #include <colorspace_fragment>
        }
      `,
    });
    return { geometry: g, material: m };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const u = material.uniforms;
    u.uTime.value = animate ? state.clock.elapsedTime : 0;
    u.uPixelRatio.value = dpr;
    (u.uPointer.value as THREE.Vector2).set(pointer.current.x, pointer.current.y);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

/** Organic cellular wireframe membrane that ripples around the cursor. */
function CellularMesh({ pointer, animate }: FieldProps) {
  const { geometry, material } = useMemo(() => {
    const g = new THREE.PlaneGeometry(20, 12, 56, 32);
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      wireframe: true,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uColorA: { value: new THREE.Color(GARDEN) },
        uColorB: { value: new THREE.Color(PLUMERIA) },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform vec2 uPointer;
        varying float vH;
        void main() {
          vec3 p = position;
          float w = sin(p.x * 0.7 + uTime * 0.6) * 0.25 + cos(p.y * 0.9 + uTime * 0.5) * 0.2;
          float dist = distance(p.xy, uPointer * vec2(9.0, 5.5));
          w += sin(dist * 2.2 - uTime * 2.5) * 0.24 * smoothstep(5.0, 0.0, dist);
          p.z += w;
          vH = w;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColorA;
        uniform vec3 uColorB;
        varying float vH;
        void main() {
          float t = smoothstep(-0.3, 0.45, vH);
          gl_FragColor = vec4(mix(uColorA, uColorB, t), 0.11 + t * 0.12);
          #include <colorspace_fragment>
        }
      `,
    });
    return { geometry: g, material: m };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const u = material.uniforms;
    u.uTime.value = animate ? state.clock.elapsedTime : 0;
    (u.uPointer.value as THREE.Vector2).set(pointer.current.x, pointer.current.y);
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[0, -0.6, -3.2]}
      rotation={[-0.75, 0, 0]}
      frustumCulled={false}
    />
  );
}

/** Soft translucent floating nodes drifting around the hero. */
function FloatingNodes({ animate }: { animate: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const nodes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        x: (Math.random() - 0.5) * 13,
        y: (Math.random() - 0.5) * 7,
        z: -3 + Math.random() * 3.5,
        s: 0.18 + Math.random() * 0.42,
        speed: 0.2 + Math.random() * 0.4,
        phase: Math.random() * Math.PI * 2,
        color: i % 2 === 0 ? PLUMERIA : GARDEN,
      })),
    []
  );

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const c = new THREE.Color();
    nodes.forEach((n, i) => mesh.setColorAt(i, c.set(n.color)));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [nodes]);

  useFrame((state) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = animate ? state.clock.elapsedTime : 0;
    nodes.forEach((n, i) => {
      dummy.position.set(
        n.x + Math.sin(t * n.speed + n.phase) * 0.35,
        n.y + Math.cos(t * n.speed * 0.8 + n.phase) * 0.45,
        n.z
      );
      const pulse = 1 + Math.sin(t * n.speed * 1.4 + n.phase) * 0.08;
      dummy.scale.setScalar(n.s * pulse);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, nodes.length]} frustumCulled={false}>
      <sphereGeometry args={[1, 24, 24]} />
      <meshBasicMaterial transparent opacity={0.15} depthWrite={false} />
    </instancedMesh>
  );
}

/** Parallax rig: smooths raw pointer input and tilts the whole field. */
function Rig({ pointer, animate, children }: FieldProps & { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    const p = pointer.current;
    if (animate) {
      p.x = THREE.MathUtils.damp(p.x, p.tx, 3.2, delta);
      p.y = THREE.MathUtils.damp(p.y, p.ty, 3.2, delta);
    }
    const g = group.current;
    if (!g) return;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, p.x * 0.12, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -p.y * 0.08, 3, delta);
    g.position.x = THREE.MathUtils.damp(g.position.x, p.x * 0.35, 3, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, p.y * 0.25, 3, delta);
  });
  return <group ref={group}>{children}</group>;
}

/**
 * Full-bleed, pointer-reactive WebGL ambient field mounted behind the Hero.
 * Pauses when scrolled out of view and renders a static frame under
 * prefers-reduced-motion. Falls back silently on WebGL context loss.
 */
export default function HeroWebGLCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<PointerState>({ x: 0, y: 0, tx: 0, ty: 0 });
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [inView, setInView] = useState(true);
  const [lost, setLost] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0,
    });
    io.observe(el);

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.current.tx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1.2, 1.2);
      pointer.current.ty = THREE.MathUtils.clamp(-(((e.clientY - rect.top) / rect.height) * 2 - 1), -1.2, 1.2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const animate = reduced === false;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    >
      {reduced !== null && !lost && (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 9], fov: 50 }}
          frameloop={!animate ? "demand" : inView ? "always" : "never"}
          gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setLost(true);
            });
          }}
        >
          <Rig pointer={pointer} animate={animate}>
            <CellularMesh pointer={pointer} animate={animate} />
            <ParticleField pointer={pointer} animate={animate} />
            <FloatingNodes animate={animate} />
          </Rig>
        </Canvas>
      )}
    </div>
  );
}
