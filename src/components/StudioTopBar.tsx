"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Check, ChevronDown, LogOut, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { logout } from "@/app/login/actions";
import { useStudioControls } from "@/components/studio/StudioControlsContext";

interface StudioTopBarProps {
  liveUrl: string;
}

const SECTIONS = [
  { id: "canvas-music", label: "Dynamic Island" },
  { id: "canvas-hero", label: "Hero" },
  { id: "canvas-expertise", label: "Areas of expertise" },
  { id: "canvas-stack", label: "Tech stack" },
  { id: "canvas-projects", label: "Selected projects" },
  { id: "canvas-experience", label: "Experience" },
  { id: "canvas-achievements", label: "Achievements" },
  { id: "canvas-contact", label: "Say hello" },
  { id: "canvas-legal", label: "Footer" },
];

export function StudioTopBar({ liveUrl }: StudioTopBarProps) {
  const pathname = usePathname();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("canvas-hero");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { viewport, setViewport, canvasTheme, setCanvasTheme, jumpToSection } = useStudioControls();

  const isOverview = pathname.startsWith("/dashboard/overview");
  const activeLabel = SECTIONS.find((s) => s.id === activeSection)?.label ?? "Hero";

  useEffect(() => {
    if (!confirmOpen && !menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setConfirmOpen(false);
        setMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [confirmOpen, menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-black/8 bg-white text-[#0A0A0B] px-4 sm:px-6 flex items-center justify-between gap-3">
        {/* Left: Logo + "Studio" (serif) + Visual Editor | Overview pill */}
        <div className="flex items-center gap-4 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2 group">
            <BrandLogo size={28} surfaceColor="#FFFFFF" className="text-[#0A0A0B]" />
            <span
              style={{ fontFamily: "var(--font-display)" }}
              className="text-[20px] leading-none tracking-tight text-[#0A0A0B]"
            >
              Studio
            </span>
          </Link>

          <nav
            aria-label="Workspace mode"
            className="flex items-center p-1 rounded-full bg-[#F4F4F0] border border-black/8"
          >
            <Link
              href="/dashboard"
              className={`px-3.5 py-1 rounded-full text-[12.5px] font-medium transition-all ${
                !isOverview
                  ? "bg-[#0A0A0B] text-white"
                  : "text-[#52525B] hover:text-[#0A0A0B]"
              }`}
            >
              Visual Editor
            </Link>
            <Link
              href="/dashboard/overview"
              className={`px-3.5 py-1 rounded-full text-[12.5px] font-medium transition-all ${
                isOverview
                  ? "bg-[#0A0A0B] text-white"
                  : "text-[#52525B] hover:text-[#0A0A0B]"
              }`}
            >
              Overview
            </Link>
          </nav>
        </div>

        {/* Center: Section Dropdown + Desktop|Mobile + Light|Dark (exact FigCraft style) */}
        {!isOverview && (
          <div className="hidden md:flex items-center gap-2.5">
            {/* Custom V2 Section Jump Dropdown */}
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="h-8 pl-3.5 pr-3 rounded-full bg-[#F4F4F0] border border-black/8 hover:border-black/20 text-[12px] font-medium text-[#0A0A0B] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>{activeLabel}</span>
                <ChevronDown
                  size={13}
                  className={`text-[#52525B] transition-transform duration-200 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  role="listbox"
                  className="absolute left-0 top-[calc(100%+8px)] w-52 rounded-[20px] bg-white border border-black/10 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.14)] z-50"
                >
                  {SECTIONS.map((s) => {
                    const isCurrent = s.id === activeSection;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="option"
                        aria-selected={isCurrent}
                        onClick={() => {
                          setActiveSection(s.id);
                          jumpToSection(s.id);
                          setMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-[12.5px] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          isCurrent
                            ? "bg-[#0A0A0B] text-white"
                            : "text-[#3F3F46] hover:bg-[#F4F4F0] hover:text-[#0A0A0B]"
                        }`}
                      >
                        <span>{s.label}</span>
                        {isCurrent && <Check size={13} />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Desktop | Mobile */}
            <div className="flex items-center p-0.5 rounded-full bg-[#F4F4F0] border border-black/8">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                  viewport === "desktop"
                    ? "bg-white text-[#0A0A0B] shadow-xs"
                    : "text-[#71717A] hover:text-[#0A0A0B]"
                }`}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                  viewport === "mobile"
                    ? "bg-white text-[#0A0A0B] shadow-xs"
                    : "text-[#71717A] hover:text-[#0A0A0B]"
                }`}
              >
                Mobile
              </button>
            </div>

            {/* Light | Dark canvas preview */}
            <div className="flex items-center p-0.5 rounded-full bg-[#F4F4F0] border border-black/8">
              <button
                type="button"
                onClick={() => setCanvasTheme("light")}
                className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                  canvasTheme === "light"
                    ? "bg-white text-[#0A0A0B] shadow-xs"
                    : "text-[#71717A] hover:text-[#0A0A0B]"
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setCanvasTheme("dark")}
                className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
                  canvasTheme === "dark"
                    ? "bg-white text-[#0A0A0B] shadow-xs"
                    : "text-[#71717A] hover:text-[#0A0A0B]"
                }`}
              >
                Dark
              </button>
            </div>
          </div>
        )}

        {/* Right: Live site ↗ + Sign Out */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium bg-[#F4F4F0] border border-black/8 text-[#0A0A0B] hover:bg-[#EAEAE4] transition-colors"
          >
            <span>Live site</span>
            <ArrowUpRight size={13} />
          </a>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            title="Sign out"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-medium bg-[#0A0A0B] text-white hover:opacity-88 transition-opacity cursor-pointer"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {confirmOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setConfirmOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-title"
            className="relative w-full max-w-[360px] rounded-[28px] bg-white text-[#0A0A0B] border border-black/10 p-7 shadow-[0_28px_80px_rgba(0,0,0,0.22)]"
          >
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              aria-label="Close"
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#F4F4F0] text-[#52525B] hover:text-[#0A0A0B] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={15} />
            </button>

            <h2
              id="signout-title"
              style={{ fontFamily: "var(--font-display)" }}
              className="text-[26px] leading-tight text-[#0A0A0B]"
            >
              Sign out?
            </h2>
            <p className="text-[13.5px] text-[#71717A] mt-1.5 leading-relaxed">
              You will be returned to the Studio login screen.
            </p>

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="flex-1 h-11 rounded-full bg-[#F4F4F0] text-[#0A0A0B] text-[13.5px] font-bold hover:bg-[#EAEAE4] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <form action={logout} className="flex-1">
                <button
                  type="submit"
                  className="w-full h-11 rounded-full bg-[#0A0A0B] text-white text-[13.5px] font-bold hover:opacity-88 transition-opacity cursor-pointer"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
