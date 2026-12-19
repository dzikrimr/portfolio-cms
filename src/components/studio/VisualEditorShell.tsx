"use client";

import { useState } from "react";
import { PortfolioCanvas } from "./PortfolioCanvas";
import { InspectorPanel } from "./InspectorPanel";
import { useStudioControls } from "./StudioControlsContext";
import type { SelectionTarget, StudioData } from "./types";

export function VisualEditorShell({ initialData }: { initialData: StudioData }) {
  const [data, setData] = useState<StudioData>(initialData);
  const [selection, setSelection] = useState<SelectionTarget>({ type: "hero" });
  const { viewport, canvasTheme } = useStudioControls();

  return (
    <div className="flex-1 flex flex-col lg:flex-row lg:fixed lg:inset-x-0 lg:top-14 lg:bottom-0 lg:overflow-hidden">
      {/* Main Full-Bleed Live Web Canvas — own scroll container so scrollbar sits directly left of the sidebar */}
      <div
        className={`flex-1 min-w-0 lg:h-full lg:overflow-y-auto flex flex-col ${
          viewport === "mobile"
            ? "studio-stage-grid"
            : canvasTheme === "dark"
              ? "bg-[#0A0A0B]"
              : "bg-[#F7F7F4]"
        }`}
      >
        <PortfolioCanvas
          data={data}
          selection={selection}
          onSelect={setSelection}
          viewport={viewport}
          canvasTheme={canvasTheme}
        />
      </div>

      {/* Right Contextual Inspector Sidebar */}
      <InspectorPanel
        data={data}
        setData={setData}
        selection={selection}
        onSelect={setSelection}
      />
    </div>
  );
}
