"use client";

import { createContext, useContext, useState } from "react";

interface StudioControlsContextValue {
  viewport: "desktop" | "mobile";
  setViewport: (v: "desktop" | "mobile") => void;
  canvasTheme: "light" | "dark";
  setCanvasTheme: (t: "light" | "dark") => void;
  jumpToSection: (id: string) => void;
}

const StudioControlsContext = createContext<StudioControlsContextValue | null>(null);

export function StudioControlsProvider({ children }: { children: React.ReactNode }) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [canvasTheme, setCanvasTheme] = useState<"light" | "dark">("light");

  const jumpToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <StudioControlsContext.Provider
      value={{ viewport, setViewport, canvasTheme, setCanvasTheme, jumpToSection }}
    >
      {children}
    </StudioControlsContext.Provider>
  );
}

export function useStudioControls() {
  const ctx = useContext(StudioControlsContext);
  if (!ctx) {
    throw new Error("useStudioControls must be used inside StudioControlsProvider");
  }
  return ctx;
}
