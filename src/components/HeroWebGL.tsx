"use client";

import dynamic from "next/dynamic";

// Three.js / WebGL is browser-only: load lazily with SSR disabled so server
// rendering and Vercel builds never evaluate WebGL code.
const HeroWebGLCanvas = dynamic(() => import("@/components/HeroWebGLCanvas"), {
  ssr: false,
  loading: () => null,
});

export default function HeroWebGL() {
  return <HeroWebGLCanvas />;
}
