"use client";

import { useState } from "react";
import { Box, ScanSearch } from "lucide-react";
import ScanComparison from "@/components/ScanComparison";
import Liver3DLazy from "@/components/Liver3DLazy";
import { PulseButton } from "@/components/ui/PulseButton";

type Mode = "compare" | "viewer";

/** Tip 2: Switch between 2D comparison and the 3D viewer inside the same box. */
export default function ComparisonShowcase() {
  const [mode, setMode] = useState<Mode>("compare");

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Showcase view">
        <PulseButton
          variant={mode === "compare" ? "garden" : "surface"}
          role="tab"
          aria-selected={mode === "compare"}
          onClick={() => setMode("compare")}
        >
          <ScanSearch className="h-4 w-4" aria-hidden /> 2D Scan Comparison
        </PulseButton>
        <PulseButton
          variant={mode === "viewer" ? "garden" : "surface"}
          role="tab"
          aria-selected={mode === "viewer"}
          onClick={() => setMode("viewer")}
        >
          <Box className="h-4 w-4" aria-hidden /> 3D Liver Viewer
        </PulseButton>
      </div>

      {mode === "compare" ? (
        <ScanComparison />
      ) : (
        <div className="card p-4 sm:p-6">
          <Liver3DLazy />
        </div>
      )}
    </div>
  );
}
