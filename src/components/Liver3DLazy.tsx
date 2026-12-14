"use client";

import dynamic from "next/dynamic";

// Interactive 3D viewport is browser-only and loaded on demand (SSR disabled).
const Liver3DViewer = dynamic(() => import("@/components/Liver3DViewer"), {
  ssr: false,
  loading: () => (
    <div className="skeleton h-[28rem] w-full rounded-3xl" role="status" aria-label="Loading 3D viewer" />
  ),
});

export default function Liver3DLazy() {
  return <Liver3DViewer />;
}
