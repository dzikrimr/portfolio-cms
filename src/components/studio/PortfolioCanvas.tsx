"use client";

import { useState } from "react";
import * as LucideIcons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Cpu,
  Globe,
  Layers,
  Link2,
  Mail,
  Play,
  Send,
  Smartphone,
  Star,
  Terminal,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import type { SelectionTarget, StudioData } from "./types";

interface PortfolioCanvasProps {
  data: StudioData;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  viewport: "desktop" | "mobile";
  canvasTheme?: "light" | "dark";
}

function isSelected(current: SelectionTarget, check: SelectionTarget): boolean {
  if (current.type !== check.type) return false;
  if ("id" in current && "id" in check) return current.id === check.id;
  if ("slug" in current && "slug" in check) return current.slug === check.slug;
  return true;
}

function resolveLucideIcon(iconName: string): LucideIcon {
  const icon = (LucideIcons as unknown as Record<string, LucideIcon>)[iconName];
  return icon ?? LucideIcons.Layers;
}

function pickProjectFallbackIcon(tags: string[]) {
  const joined = tags.join(" ").toLowerCase();
  if (joined.includes("ai") || joined.includes("llm") || joined.includes("ml") || joined.includes("python")) {
    return Cpu;
  }
  if (joined.includes("flutter") || joined.includes("android") || joined.includes("mobile") || joined.includes("kotlin")) {
    return Smartphone;
  }
  if (joined.includes("go") || joined.includes("node") || joined.includes("laravel") || joined.includes("api")) {
    return Terminal;
  }
  if (joined.includes("next") || joined.includes("react") || joined.includes("web")) {
    return Globe;
  }
  return Layers;
}

function parseMedalBadge(rank: string, tier: string) {
  const r = (rank || "").toLowerCase();
  if (r.includes("1") || r.includes("first") || tier === "gold")
    return { isWinner: true, num: "1", suffix: "st", label: "WINNER" };
  if (r.includes("2") || r.includes("second") || tier === "silver")
    return { isWinner: true, num: "2", suffix: "nd", label: "WINNER" };
  if (r.includes("3") || r.includes("third") || tier === "bronze")
    return { isWinner: true, num: "3", suffix: "rd", label: "WINNER" };
  return { isWinner: false, num: "", suffix: "", label: "FINALIST" };
}

/**
 * Pure Canva-style rectangular bounding box wrapper (sharp rectangle + 4 corner handles,
 * never hugs rounded pills or clips).
 */
function CanvaBox({
  label,
  selected,
  onClick,
  onDarkBg = false,
  className = "",
  children,
}: {
  label: string;
  selected: boolean;
  onClick: (e: React.MouseEvent) => void;
  onDarkBg?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const strokeColor = onDarkBg ? "border-white" : "border-[#0A0A0B]";
  const hoverStroke = onDarkBg ? "group-hover/cbox:border-white/60" : "group-hover/cbox:border-[#0A0A0B]/45";
  const handleBg = onDarkBg ? "bg-[#0A0A0B] border-white" : "bg-white border-[#0A0A0B]";
  const tagBg = onDarkBg ? "bg-white text-[#0A0A0B]" : "bg-[#0A0A0B] text-white";

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(e as unknown as React.MouseEvent);
        }
      }}
      className={`group/cbox relative cursor-pointer outline-none ${className}`}
    >
      {/* Rectangular Canva bounding overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1.5 z-20 transition-colors ${
          selected
            ? `border-[1.5px] ${strokeColor}`
            : `border border-transparent ${hoverStroke}`
        }`}
      >
        {/* 4 Canva corner anchor squares (shown when selected) */}
        {selected && (
          <>
            <span className={`absolute -top-1 -left-1 w-2 h-2 border-[1.5px] ${handleBg}`} />
            <span className={`absolute -top-1 -right-1 w-2 h-2 border-[1.5px] ${handleBg}`} />
            <span className={`absolute -bottom-1 -left-1 w-2 h-2 border-[1.5px] ${handleBg}`} />
            <span className={`absolute -bottom-1 -right-1 w-2 h-2 border-[1.5px] ${handleBg}`} />
          </>
        )}

        {/* Top-left floating label tag */}
        <span
          className={`absolute -top-5 left-0 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-opacity ${tagBg} ${
            selected ? "opacity-100" : "opacity-0 group-hover/cbox:opacity-100"
          }`}
        >
          {label}
        </span>
      </div>

      {children}
    </div>
  );
}

function resolveAssetUrl(src?: string | null): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed || trimmed === "#") return null;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  if (trimmed.startsWith("/portraits/")) return trimmed;
  if (trimmed.startsWith("/")) return `https://dzikrimr.site${trimmed}`;
  return `https://dzikrimr.site/${trimmed}`;
}

function SafeProjectThumb({
  src,
  alt,
  isDarkCard,
  isMobile,
  FallbackIcon,
}: {
  src: string | null;
  alt: string;
  isDarkCard: boolean;
  isMobile: boolean;
  FallbackIcon: LucideIcon;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveAssetUrl(src);

  if (!resolved || failed) {
    return (
      <div
        className={`${
          isMobile ? "w-[78px] h-[78px] rounded-[16px]" : "w-[120px] h-[120px] rounded-[22px]"
        } shrink-0 flex items-center justify-center border ${
          isDarkCard
            ? "bg-white/6 border-white/10 text-white/75"
            : "bg-[#F1F1EC] border-black/8 text-[#0A0A0B]/70"
        }`}
      >
        <FallbackIcon size={26} />
      </div>
    );
  }

  return (
    <div
      className={`${
        isMobile ? "w-[84px] h-[84px] rounded-[16px]" : "w-[180px] h-[128px] rounded-[20px]"
      } overflow-hidden shrink-0 border ${
        isDarkCard ? "bg-[#18181D] border-white/10" : "bg-[#F1F1EC] border-black/8"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolved}
        alt={alt}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover grayscale-[20%]"
      />
    </div>
  );
}

const MEDAL_STAGGER_TOP = [28, 86, 46, 102, 54, 92];

const ROW_CARD_WIDTHS = [
  ["w-[600px]", "w-[510px]", "w-[565px]", "w-[495px]"],
  ["w-[485px]", "w-[620px]", "w-[515px]", "w-[580px]"],
  ["w-[640px]", "w-[500px]", "w-[585px]", "w-[530px]"],
];

const MOBILE_ROW_CARD_WIDTHS = [
  ["w-[315px]", "w-[265px]", "w-[295px]", "w-[260px]"],
  ["w-[260px]", "w-[320px]", "w-[270px]", "w-[300px]"],
  ["w-[325px]", "w-[265px]", "w-[300px]", "w-[275px]"],
];

export function PortfolioCanvas({
  data,
  selection,
  onSelect,
  viewport,
  canvasTheme = "light",
}: PortfolioCanvasProps) {
  const { settings, aboutSkills, techStacks, projects, experiences, achievements, legalPages } = data;
  const isMobile = viewport === "mobile";
  const isDark = canvasTheme === "dark";

  const [reelIdx, setReelIdx] = useState(0);
  const fullName = `${settings.firstName} ${settings.lastName}`.trim() || "Dzikri Murtadlo";
  const hasCv = Boolean(settings.cvDownloadUrl && settings.cvDownloadUrl !== "#");

  const projectRows: typeof projects[] = [[], [], []];
  projects.forEach((p, idx) => {
    projectRows[idx % 3].push(p);
  });
  const activeProjectRows = projectRows.filter((r) => r.length > 0);

  const safeReelIdx = experiences.length > 0 ? reelIdx % experiences.length : 0;
  const activeExp = experiences[safeReelIdx] ?? null;
  const prevExp =
    experiences.length > 1
      ? experiences[(safeReelIdx - 1 + experiences.length) % experiences.length]
      : null;
  const nextExp =
    experiences.length > 1 ? experiences[(safeReelIdx + 1) % experiences.length] : null;

  return (
    <div
      className={`transition-all duration-300 ${
        isDark ? "bg-[#0A0A0B] text-[#F7F7F4] invert-[0.94] hue-rotate-180" : "bg-[#F7F7F4] text-[#0A0A0B]"
      } ${
        isMobile
          ? "w-[390px] mx-auto my-6 rounded-[40px] border border-black/15 shadow-[0_24px_70px_rgba(0,0,0,0.14)] overflow-hidden"
          : "w-full min-h-full"
      }`}
    >
      {/* 1. LIVE HEADER WITH DYNAMIC ISLAND */}
      <div
        id="canvas-music"
        className={`scroll-mt-16 relative flex items-center ${
          isMobile ? "justify-center px-5 pt-6 pb-3" : "justify-between px-8 xl:px-12 pt-7 pb-4"
        }`}
      >
        {!isMobile && <BrandLogo size={32} surfaceColor="#F7F7F4" className="text-[#0A0A0B]" />}
        <CanvaBox
          label="Dynamic Island · Music"
          selected={isSelected(selection, { type: "music" })}
          onClick={() => onSelect({ type: "music" })}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`h-10 rounded-full bg-[#0A0A0B] text-white flex items-center justify-between shadow-md ${
                isMobile ? "w-[205px] px-4" : "w-[248px] px-5"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Play size={12} className="fill-white" />
                <span className="text-[12px] opacity-85">00:00</span>
              </div>
              <div className="flex items-center gap-[2.5px] h-3.5">
                {[40, 75, 100, 60, 85, 45, 70, 55, 90].map((h, i) => (
                  <span
                    key={i}
                    className="w-[2px] rounded-full bg-white/80"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#0A0A0B] text-white flex flex-col items-center justify-center gap-1 shadow-md shrink-0">
              <span className="w-3.5 h-[1.5px] bg-white rounded-full" />
              <span className="w-3.5 h-[1.5px] bg-white rounded-full" />
            </div>
          </div>
        </CanvaBox>
        {!isMobile && <div className="w-8" />}
      </div>

      {/* 2. HERO SECTION */}
      <section
        id="canvas-hero"
        className={`scroll-mt-16 ${isMobile ? "px-5 pt-8 pb-14" : "px-8 xl:px-12 pt-12 pb-20"}`}
      >
        <CanvaBox
          label="Hero Identity"
          selected={isSelected(selection, { type: "hero" })}
          onClick={() => onSelect({ type: "hero" })}
        >
          <div
            className={`grid items-center ${
              isMobile ? "grid-cols-1 gap-10" : "grid-cols-12 gap-8"
            }`}
          >
            <div className={isMobile ? "flex flex-col items-start" : "col-span-7 flex flex-col items-start"}>
              <h1
                style={{ fontFamily: "var(--font-display)" }}
                className={`${
                  isMobile ? "text-[44px]" : "text-[56px] xl:text-[72px]"
                } leading-[1.04] tracking-[-0.03em] text-[#0A0A0B]`}
              >
                {fullName}
              </h1>
              <p
                className={`mt-5 ${
                  isMobile ? "text-[15px]" : "text-[17px]"
                } leading-[1.65] text-[#52525B] max-w-[540px]`}
              >
                {settings.heroDescription ||
                  "Software engineer crafting reliable backend architectures, applied AI products, and mobile applications."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="h-[46px] px-6 rounded-full bg-[#0A0A0B] text-white text-[14px] font-medium inline-flex items-center gap-2">
                  <span>Explore projects</span>
                  <ArrowUpRight size={15} />
                </span>
                <span className="h-[46px] px-6 rounded-full bg-white text-[#0A0A0B] border border-black/15 text-[14px] font-medium inline-flex items-center">
                  Say hello
                </span>
                {hasCv && (
                  <span className="h-[46px] px-4 rounded-full text-[#52525B] text-[14px] inline-flex items-center gap-1">
                    <span>Resume</span>
                    <ArrowUpRight size={15} />
                  </span>
                )}
              </div>
            </div>

            <div
              className={`${
                isMobile ? "min-h-[300px]" : "col-span-5 min-h-[380px]"
              } relative flex items-center justify-center`}
            >
              <div
                className={`absolute ${
                  isMobile ? "w-[170px] h-[230px]" : "w-[205px] h-[285px]"
                } rounded-[28px] overflow-hidden bg-[#EAEAE4] border border-black/8 shadow-lg -translate-x-9 translate-y-2.5 -rotate-8`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/portraits/portrait2.png"
                  alt=""
                  className="w-full h-full object-cover grayscale contrast-105 opacity-75"
                />
              </div>
              <div
                className={`absolute ${
                  isMobile ? "w-[170px] h-[230px]" : "w-[205px] h-[285px]"
                } rounded-[28px] overflow-hidden bg-[#E4E4DD] border border-black/8 shadow-lg translate-x-9 translate-y-2.5 rotate-8`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/portraits/portrait3.png"
                  alt=""
                  className="w-full h-full object-cover grayscale contrast-105 opacity-75"
                />
              </div>
              <div
                className={`relative z-10 ${
                  isMobile ? "w-[195px] h-[265px]" : "w-[235px] h-[325px]"
                } rounded-[32px] overflow-hidden bg-[#111114] border border-black/10 shadow-[0_24px_60px_rgba(0,0,0,0.22)] flex items-center justify-center`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveAssetUrl(settings.portraitImage) ?? "/portraits/portrait.png"}
                  alt={fullName}
                  onError={(e) => {
                    e.currentTarget.src = "/portraits/portrait.png";
                  }}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </CanvaBox>
      </section>

      {/* 3. AREAS OF EXPERTISE (Pure live layout — no Add buttons on canvas) */}
      <section
        id="canvas-expertise"
        className={`scroll-mt-16 ${isMobile ? "px-5 py-12" : "px-8 xl:px-12 py-16"}`}
      >
        <h2
          style={{ fontFamily: "var(--font-display)" }}
          className={`${isMobile ? "text-[32px]" : "text-[44px] xl:text-[50px]"} leading-[1.1] text-[#0A0A0B] mb-9`}
        >
          Areas of expertise
        </h2>

        <div className="flex flex-col gap-5">
          {aboutSkills.map((skill, index) => {
            const Icon = resolveLucideIcon(skill.iconName);
            const isInverted = index % 2 === 1;
            return (
              <CanvaBox
                key={skill.id}
                label={`Expertise · ${skill.label}`}
                selected={isSelected(selection, { type: "aboutSkill", id: skill.id })}
                onClick={() => onSelect({ type: "aboutSkill", id: skill.id })}
              >
                <div
                  className={`${
                    isMobile
                      ? "rounded-[28px] px-6 py-6 flex-col items-start gap-4"
                      : "rounded-full px-9 py-7 flex-row items-center gap-8"
                  } flex border ${
                    isInverted
                      ? "bg-[#0A0A0B] text-white border-transparent shadow-[0_16px_40px_rgba(0,0,0,0.16)]"
                      : "bg-white text-[#0A0A0B] border-black/8"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-full shrink-0 flex items-center justify-center ${
                      isInverted ? "bg-[#F7F7F4] text-[#0A0A0B]" : "bg-[#F1F1EC] text-[#0A0A0B]"
                    }`}
                  >
                    <Icon size={20} />
                  </div>
                  <div
                    className={`flex-1 flex ${
                      isMobile ? "flex-col gap-2" : "flex-row items-center justify-between gap-8"
                    }`}
                  >
                    <h3
                      style={{ fontFamily: "var(--font-display)" }}
                      className={`${isMobile ? "text-[22px]" : "text-[26px]"} leading-tight shrink-0`}
                    >
                      {skill.label}
                    </h3>
                    <p
                      className={`text-[14px] leading-[1.6] max-w-[520px] ${
                        isInverted ? "text-white/70" : "text-[#52525B]"
                      }`}
                    >
                      {skill.description}
                    </p>
                  </div>
                </div>
              </CanvaBox>
            );
          })}
        </div>
      </section>

      {/* 4. TECH STACK (Full-bleed black band, generous vertical padding so Canva box never clips) */}
      <section id="canvas-stack" className="scroll-mt-16 py-12">
        <div className={`mb-7 ${isMobile ? "px-5" : "px-8 xl:px-12"}`}>
          <h2
            style={{ fontFamily: "var(--font-display)" }}
            className={`${isMobile ? "text-[32px]" : "text-[44px] xl:text-[50px]"} leading-[1.1] text-[#0A0A0B]`}
          >
            Tech stack
          </h2>
        </div>

        <div className="w-full bg-[#0A0A0B] border-y border-white/10 py-10 px-6 overflow-x-auto">
          <div className="flex items-center gap-5 w-max py-2">
            {techStacks.map((tech) => (
              <CanvaBox
                key={tech.id}
                label={tech.name}
                onDarkBg
                selected={isSelected(selection, { type: "techStack", id: tech.id })}
                onClick={() => onSelect({ type: "techStack", id: tech.id })}
                className="shrink-0"
              >
                <div className="inline-flex items-center gap-3.5 px-6 py-3.5 rounded-full bg-[#F4F4F0] text-[#0A0A0B]">
                  {tech.logoSvg ? (
                    <span
                      className="w-6 h-6 flex items-center justify-center text-[#0A0A0B] [&_svg]:w-6 [&_svg]:h-6"
                      dangerouslySetInnerHTML={{ __html: tech.logoSvg }}
                    />
                  ) : (
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0A0A0B]" />
                  )}
                  <span className="text-[17px] font-medium tracking-tight whitespace-nowrap">
                    {tech.name}
                  </span>
                </div>
              </CanvaBox>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SELECTED PROJECTS (3 staggered rows with generous py-6 so Canva box & tag NEVER clip!) */}
      <section id="canvas-projects" className="scroll-mt-16 py-14">
        <div
          className={`flex items-end justify-between gap-4 mb-3 ${
            isMobile ? "px-5" : "px-8 xl:px-12"
          }`}
        >
          <h2
            style={{ fontFamily: "var(--font-display)" }}
            className={`${isMobile ? "text-[32px]" : "text-[44px] xl:text-[50px]"} leading-[1.1] text-[#0A0A0B]`}
          >
            Selected projects
          </h2>
          {!isMobile && (
            <span className="text-[13px] text-[#71717A] pb-1.5">
              Scroll to explore all {projects.length} works
            </span>
          )}
        </div>

        <div className="flex flex-col gap-4">
          {activeProjectRows.map((rowProjects, rowIndex) => (
            <div
              key={rowIndex}
              className={`flex items-stretch gap-5 overflow-x-auto pt-6 pb-5 ${
                isMobile ? "px-5" : "px-8 xl:px-12"
              }`}
            >
              {rowProjects.map((project, cardIdx) => {
                const isDarkCard = (rowIndex + cardIdx) % 2 === 0;
                const primaryImage = project.images?.[0] ?? null;
                const FallbackIcon = pickProjectFallbackIcon(project.tags ?? []);
                const widthClass = isMobile
                  ? MOBILE_ROW_CARD_WIDTHS[rowIndex % MOBILE_ROW_CARD_WIDTHS.length][
                      cardIdx % MOBILE_ROW_CARD_WIDTHS[0].length
                    ]
                  : ROW_CARD_WIDTHS[rowIndex % ROW_CARD_WIDTHS.length][
                      cardIdx % ROW_CARD_WIDTHS[0].length
                    ];

                return (
                  <CanvaBox
                    key={project.id}
                    label={`Project · ${project.title}`}
                    selected={isSelected(selection, { type: "project", id: project.id })}
                    onClick={() => onSelect({ type: "project", id: project.id })}
                    className="shrink-0"
                  >
                    <div
                      className={`${
                        isMobile
                          ? `${widthClass} min-h-[130px] rounded-[24px] p-4`
                          : `${widthClass} min-h-[172px] rounded-[34px] p-5`
                      } flex items-center justify-between gap-5 border ${
                        isDarkCard
                          ? "bg-[#0A0A0B] text-white border-transparent shadow-[0_12px_30px_rgba(0,0,0,0.16)]"
                          : "bg-white text-[#0A0A0B] border-black/10"
                      }`}
                    >
                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                        <div>
                          <h3
                            style={{ fontFamily: "var(--font-display)" }}
                            className={`${isMobile ? "text-[19px]" : "text-[25px]"} leading-[1.15] truncate`}
                          >
                            {project.title}
                          </h3>
                          <p
                            className={`mt-1.5 text-[13px] leading-[1.5] line-clamp-2 ${
                              isDarkCard ? "text-white/70" : "text-[#52525B]"
                            }`}
                          >
                            {project.description}
                          </p>
                        </div>
                        {project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {project.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className={`px-2.5 py-0.5 rounded-full text-[11px] ${
                                  isDarkCard ? "bg-white/12 text-white" : "bg-[#F1F1EC] text-[#52525B]"
                                }`}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <SafeProjectThumb
                        src={primaryImage}
                        alt={project.title}
                        isDarkCard={isDarkCard}
                        isMobile={isMobile}
                        FallbackIcon={FallbackIcon}
                      />
                    </div>
                  </CanvaBox>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* 6. EXPERIENCE & ACHIEVEMENTS */}
      <section
        id="canvas-experience"
        className={`scroll-mt-16 ${isMobile ? "px-5 py-12" : "px-8 xl:px-12 py-16"}`}
      >
        <div className={`grid gap-10 ${isMobile ? "grid-cols-1" : "grid-cols-12 items-start"}`}>
          {/* Left: Experience Casino Slot Reel */}
          <div className={isMobile ? "space-y-4" : "col-span-6 space-y-5"}>
            <div className="flex items-end justify-between gap-3">
              <h2
                style={{ fontFamily: "var(--font-display)" }}
                className={`${isMobile ? "text-[30px]" : "text-[40px]"} leading-[1.1] text-[#0A0A0B]`}
              >
                Experience
              </h2>
              {experiences.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setReelIdx((prev) => (prev - 1 + experiences.length) % experiences.length)
                    }
                    aria-label="Previous experience"
                    className="w-8 h-8 rounded-full bg-white border border-black/12 flex items-center justify-center hover:bg-[#0A0A0B] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setReelIdx((prev) => (prev + 1) % experiences.length)}
                    aria-label="Next experience"
                    className="w-8 h-8 rounded-full bg-white border border-black/12 flex items-center justify-center hover:bg-[#0A0A0B] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronDown size={15} />
                  </button>
                </div>
              )}
            </div>

            {activeExp && (
              <div className="relative py-2 space-y-3">
                {prevExp && (
                  <button
                    type="button"
                    onClick={() => {
                      const idx = experiences.findIndex((e) => e.id === prevExp.id);
                      if (idx >= 0) setReelIdx(idx);
                      onSelect({ type: "experience", id: prevExp.id });
                    }}
                    className="w-[92%] mx-auto block text-left px-5 py-3 rounded-[22px] bg-white/55 border border-black/6 opacity-55 hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ fontFamily: "var(--font-display)" }}
                        className="text-[16px] text-[#0A0A0B] truncate"
                      >
                        {prevExp.title}
                      </span>
                      <span className="text-[11px] text-[#71717A] shrink-0">Previous</span>
                    </div>
                    <p className="text-[11px] text-[#71717A] truncate">
                      {prevExp.company} · {prevExp.year}
                    </p>
                  </button>
                )}

                <CanvaBox
                  label={`Experience · ${activeExp.year}`}
                  selected={isSelected(selection, { type: "experience", id: activeExp.id })}
                  onClick={() => onSelect({ type: "experience", id: activeExp.id })}
                >
                  <div className="p-6 rounded-[28px] bg-white border border-black/10 shadow-[0_18px_44px_rgba(0,0,0,0.08)]">
                    <h3
                      style={{ fontFamily: "var(--font-display)" }}
                      className="text-[26px] leading-tight text-[#0A0A0B]"
                    >
                      {activeExp.title}
                    </h3>
                    <p className="mt-1 text-[13px] font-medium text-[#52525B]">
                      {activeExp.company} · {activeExp.location} · {activeExp.year}
                    </p>
                    <p className="mt-3.5 text-[13.5px] leading-relaxed text-[#52525B] line-clamp-3">
                      {activeExp.description}
                    </p>
                    <div className="mt-5 pt-4 border-t border-black/8 flex items-center justify-between">
                      <span className="text-[12px] text-[#71717A]">Click to open role details and photos</span>
                      <span className="w-9 h-9 rounded-full bg-[#0A0A0B] text-white flex items-center justify-center">
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </div>
                </CanvaBox>

                {nextExp && nextExp.id !== prevExp?.id && (
                  <button
                    type="button"
                    onClick={() => {
                      const idx = experiences.findIndex((e) => e.id === nextExp.id);
                      if (idx >= 0) setReelIdx(idx);
                      onSelect({ type: "experience", id: nextExp.id });
                    }}
                    className="w-[92%] mx-auto block text-left px-5 py-3 rounded-[22px] bg-white/55 border border-black/6 opacity-55 hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ fontFamily: "var(--font-display)" }}
                        className="text-[16px] text-[#0A0A0B] truncate"
                      >
                        {nextExp.title}
                      </span>
                      <span className="text-[11px] text-[#71717A] shrink-0">Next</span>
                    </div>
                    <p className="text-[11px] text-[#71717A] truncate">
                      {nextExp.company} · {nextExp.year}
                    </p>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right: Achievements (Hanging Ribbon 3D Medals Rack) */}
          <div id="canvas-achievements" className={isMobile ? "space-y-4" : "col-span-6 space-y-5"}>
            <h2
              style={{ fontFamily: "var(--font-display)" }}
              className={`${isMobile ? "text-[30px]" : "text-[40px]"} leading-[1.1] text-[#0A0A0B]`}
            >
              Achievements
            </h2>

            <div className="relative min-h-[340px] px-3 py-6 flex items-start justify-around gap-1.5 overflow-x-auto">
              {achievements.map((ach, idx) => {
                const badge = parseMedalBadge(ach.rank, ach.tier);
                const dropPx = MEDAL_STAGGER_TOP[idx % MEDAL_STAGGER_TOP.length];

                return (
                  <CanvaBox
                    key={ach.id}
                    label={ach.rank}
                    selected={isSelected(selection, { type: "achievement", id: ach.id })}
                    onClick={() => onSelect({ type: "achievement", id: ach.id })}
                    className="shrink-0"
                  >
                    <div
                      className="flex flex-col items-center"
                      style={{ width: isMobile ? 58 : 78 }}
                    >
                      <div
                        className="relative w-full overflow-hidden pointer-events-none"
                        style={{ height: dropPx + 54 }}
                      >
                        <span
                          className="absolute bottom-0 left-1/2 w-[9px] origin-bottom -translate-x-1/2 -rotate-[8deg]"
                          style={{
                            height: dropPx + 58,
                            background: badge.isWinner
                              ? "linear-gradient(to bottom, rgba(17,17,22,0) 0%, rgba(17,17,22,0.45) 55%, rgba(17,17,22,0.95) 100%)"
                              : "linear-gradient(to bottom, rgba(90,90,98,0) 0%, rgba(90,90,98,0.42) 55%, rgba(90,90,98,0.88) 100%)",
                          }}
                        />
                        <span
                          className="absolute bottom-0 left-1/2 w-[9px] origin-bottom -translate-x-1/2 rotate-[8deg]"
                          style={{
                            height: dropPx + 58,
                            background: badge.isWinner
                              ? "linear-gradient(to bottom, rgba(28,28,34,0) 0%, rgba(28,28,34,0.45) 55%, rgba(17,17,22,0.95) 100%)"
                              : "linear-gradient(to bottom, rgba(110,110,118,0) 0%, rgba(110,110,118,0.42) 55%, rgba(90,90,98,0.88) 100%)",
                          }}
                        />
                      </div>

                      <div
                        className={`-mt-2 ${
                          isMobile ? "w-[54px] h-[54px]" : "w-[74px] h-[74px]"
                        } rounded-full flex flex-col items-center justify-center ${
                          badge.isWinner
                            ? "bg-[radial-gradient(circle_at_35%_30%,#27272E,#111115_55%,#08080A)] text-[#F7F7F4] border-2 border-[#3A3A44] shadow-[0_12px_26px_rgba(0,0,0,0.3)]"
                            : "bg-[radial-gradient(circle_at_35%_30%,#FFFFFF,#F2F2ED_60%,#DCDCD5)] text-[#0A0A0B] border-2 border-[#B8B8B0] shadow-[0_10px_22px_rgba(0,0,0,0.14)]"
                        }`}
                      >
                        <div
                          className={`w-[84%] h-[84%] rounded-full border flex flex-col items-center justify-center ${
                            badge.isWinner ? "border-white/20" : "border-black/15"
                          }`}
                        >
                          {badge.isWinner ? (
                            <div className="flex items-baseline leading-none">
                              <span
                                style={{ fontFamily: "var(--font-display)" }}
                                className={isMobile ? "text-[16px] font-bold" : "text-[22px] font-bold"}
                              >
                                {badge.num}
                              </span>
                              <span className={isMobile ? "text-[7px] font-bold" : "text-[9px] font-bold"}>
                                {badge.suffix}
                              </span>
                            </div>
                          ) : (
                            <Star size={isMobile ? 13 : 17} className="fill-current" />
                          )}
                          <span
                            className={`${
                              isMobile ? "text-[6px]" : "text-[7.5px]"
                            } font-extrabold tracking-wider uppercase mt-0.5 opacity-85`}
                          >
                            {badge.label}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CanvaBox>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. SAY HELLO (iPhone 16 Chassis + WhatsApp Chatroom) */}
      <section
        id="canvas-contact"
        className={`scroll-mt-16 ${isMobile ? "px-4 py-10" : "px-8 xl:px-12 py-16"}`}
      >
        <div className={isMobile ? "" : "max-w-[940px] mx-auto"}>
          <CanvaBox
            label="Contact & Socials"
            selected={isSelected(selection, { type: "contact" })}
            onClick={() => onSelect({ type: "contact" })}
          >
            <div
              className={`${
                isMobile ? "rounded-[44px] p-3" : "rounded-[62px] p-4"
              } bg-[#0A0A0B] shadow-[0_28px_80px_rgba(0,0,0,0.24)] border border-white/10`}
            >
              <div
                className={`relative ${
                  isMobile
                    ? "rounded-[34px] px-4 pt-14 pb-5"
                    : "rounded-[48px] pl-14 pr-8 py-9 min-h-[420px] flex items-center"
                } bg-white text-[#0A0A0B] overflow-hidden`}
              >
                {isMobile ? (
                  <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-[96px] h-[24px] rounded-full bg-[#0A0A0B]" />
                ) : (
                  <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[24px] h-[108px] rounded-full bg-[#0A0A0B]" />
                )}

                <div
                  className={`w-full grid items-center gap-6 ${
                    isMobile ? "grid-cols-1 text-center" : "grid-cols-12"
                  }`}
                >
                  <div
                    className={`${
                      isMobile
                        ? "flex flex-col items-center gap-2.5"
                        : "col-span-5 flex flex-col items-start gap-5"
                    }`}
                  >
                    <div>
                      <h2
                        style={{ fontFamily: "var(--font-display)" }}
                        className={`${isMobile ? "text-[32px]" : "text-[48px]"} leading-[1.05] text-[#0A0A0B]`}
                      >
                        Say hello.
                      </h2>
                      {!isMobile && (
                        <p className="mt-3 text-[14px] leading-relaxed text-[#52525B]">
                          Open for engineering roles, freelance builds, or technical collaborations.
                        </p>
                      )}
                    </div>
                    <span className="text-[14px] font-medium underline underline-offset-4 decoration-black/25">
                      {settings.emailUrl || "dzikrimurtadlo@gmail.com"}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span className="w-10 h-10 rounded-full bg-[#F1F1EC] border border-black/8 flex items-center justify-center">
                        <Globe size={17} />
                      </span>
                      <span className="w-10 h-10 rounded-full bg-[#F1F1EC] border border-black/8 flex items-center justify-center">
                        <Link2 size={17} />
                      </span>
                      <span className="w-10 h-10 rounded-full bg-[#F1F1EC] border border-black/8 flex items-center justify-center">
                        <Mail size={17} />
                      </span>
                    </div>
                  </div>

                  <div
                    className={`${
                      isMobile ? "h-[300px]" : "col-span-7 h-[355px]"
                    } rounded-[24px] bg-[#F7F7F4] border border-black/8 overflow-hidden flex flex-col text-left`}
                  >
                  <div className="px-4 py-3 bg-white border-b border-black/8 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#F1F1EC] border border-black/8 flex items-center justify-center">
                      <User size={16} />
                    </div>
                    <div>
                      <p className="text-[14px] font-semibold leading-tight">{fullName}</p>
                      <p className="text-[11.5px] text-[#71717A] flex items-center gap-1.5 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0A0A0B]" />
                        online
                      </p>
                    </div>
                  </div>
                  <div className="flex-1 p-4">
                    <div className="inline-block px-4 py-2.5 rounded-[18px] rounded-bl-[6px] bg-white border border-black/8 text-[13.5px]">
                      Halo, siapa nama anda?
                      <div className="text-[10px] text-[#71717A] text-right mt-0.5">Now</div>
                    </div>
                  </div>
                  <div className="p-2.5 bg-white border-t border-black/8 flex items-center gap-2">
                    <div className="flex-1 h-9 px-3.5 rounded-full bg-[#F7F7F4] border border-black/8 flex items-center text-[12.5px] text-[#71717A]">
                      Ketik nama anda...
                    </div>
                    <div className="w-9 h-9 rounded-full bg-[#0A0A0B] text-white flex items-center justify-center shrink-0">
                      <Send size={14} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CanvaBox>
        </div>
      </section>

      {/* 8. LEGAL FOOTER */}
      <footer
        id="canvas-legal"
        className={`scroll-mt-16 border-t border-black/8 flex flex-wrap items-center justify-between gap-3 ${
          isMobile ? "px-5 py-6" : "px-8 xl:px-12 py-8"
        }`}
      >
        <span className="text-[12px] text-[#71717A]">
          © {new Date().getFullYear()} {fullName}
        </span>
        <div className="flex items-center gap-4">
          {(legalPages.length > 0
            ? legalPages
            : [
                { slug: "privacy", title: "Privacy Policy", url: "#", updatedAt: null },
                { slug: "terms", title: "Terms of Service", url: "#", updatedAt: null },
              ]
          ).map((lp) => (
            <CanvaBox
              key={lp.slug}
              label={`Legal · ${lp.slug}`}
              selected={isSelected(selection, { type: "legal", slug: lp.slug })}
              onClick={() => onSelect({ type: "legal", slug: lp.slug })}
            >
              <span className="px-2 py-0.5 text-[12px] text-[#52525B] hover:text-[#0A0A0B]">
                {lp.title}
              </span>
            </CanvaBox>
          ))}
        </div>
      </footer>
    </div>
  );
}
