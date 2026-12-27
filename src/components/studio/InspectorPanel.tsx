"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  LoaderCircle,
  Play,
  Plus,
  Square,
  Trash2,
} from "lucide-react";
import { parseYouTubeMusicUrl } from "@/lib/youtube";
import { ImageInput } from "@/components/ui/ImageInput";
import { ImageListInput } from "@/components/ui/ImageListInput";
import {
  saveSiteSettingsAction,
  saveAboutSkillAction,
  deleteAboutSkillAction,
  reorderAboutSkillsAction,
  saveTechStackAction,
  deleteTechStackAction,
  reorderTechStacksAction,
  saveProjectAction,
  deleteProjectAction,
  saveExperienceAction,
  deleteExperienceAction,
  saveAchievementAction,
  deleteAchievementAction,
  saveLegalPageAction,
} from "@/app/dashboard/studio-actions";
import type { SelectionTarget, StudioData } from "./types";

interface InspectorPanelProps {
  data: StudioData;
  setData: React.Dispatch<React.SetStateAction<StudioData>>;
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
}

const TIER_OPTIONS = [
  { value: "gold", label: "Gold · 1st Winner" },
  { value: "silver", label: "Silver · 2nd Winner" },
  { value: "bronze", label: "Bronze · 3rd Winner" },
  { value: "special", label: "Special · Finalist" },
  { value: "default", label: "Default · Finalist" },
];

const INPUT_CLS =
  "w-full rounded-2xl bg-[#F4F4F0] border border-black/8 px-4 py-2.5 text-[14px] text-[#0A0A0B] placeholder:text-[#71717A] focus:outline-none focus:bg-white focus:border-[#0A0A0B] transition-colors";

const TEXTAREA_CLS =
  "w-full rounded-2xl bg-[#F4F4F0] border border-black/8 px-4 py-3 text-[14px] leading-relaxed text-[#0A0A0B] placeholder:text-[#71717A] focus:outline-none focus:bg-white focus:border-[#0A0A0B] transition-colors resize-y";

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-[13px] font-bold text-[#3F3F46]">{label}</label>
        {hint && <span className="text-[11px] text-[#A1A1AA]">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function ActionBar({
  isPending,
  saveLabel,
  onDelete,
}: {
  isPending: boolean;
  saveLabel: string;
  onDelete?: () => void;
}) {
  return (
    <div className="pt-3 flex items-center gap-2.5">
      <button
        type="submit"
        disabled={isPending}
        className="flex-1 h-11 rounded-full bg-[#0A0A0B] text-white text-[13.5px] font-medium hover:opacity-88 disabled:opacity-50 transition-opacity cursor-pointer"
      >
        {isPending ? "Saving..." : saveLabel}
      </button>
      {onDelete && (
        <button
          type="button"
          disabled={isPending}
          onClick={onDelete}
          aria-label="Delete item"
          title="Delete item"
          className="w-11 h-11 rounded-full shrink-0 border border-black/12 text-[#71717A] hover:bg-red-600 hover:border-red-600 hover:text-white flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer"
        >
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}

export function InspectorPanel({ data, setData, selection, onSelect }: InspectorPanelProps) {
  const [isPending, startTransition] = useTransition();
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const flash = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg(null), 2800);
  };

  const [heroDraft, setHeroDraft] = useState(data.settings);
  const [skillDraft, setSkillDraft] = useState({
    iconName: "Code2",
    label: "",
    description: "",
    sortOrder: 0,
  });
  const [techDraft, setTechDraft] = useState({ name: "", logoSvg: "", sortOrder: 0 });
  const [projectDraft, setProjectDraft] = useState({
    title: "",
    description: "",
    images: [] as string[],
    tagsText: "",
    link: "",
  });
  const [expDraft, setExpDraft] = useState({
    year: "",
    command: "",
    title: "",
    company: "",
    location: "",
    description: "",
    outputText: "",
    image: "",
    skillsText: "",
  });
  const [achDraft, setAchDraft] = useState({
    title: "",
    event: "",
    description: "",
    date: "",
    image: "",
    rank: "",
    tier: "gold",
  });
  const [legalDraft, setLegalDraft] = useState({ title: "", url: "" });
  const previewIframeRef = useRef<HTMLIFrameElement>(null);
  const tierDropdownRef = useRef<HTMLDivElement>(null);
  const [tierMenuOpen, setTierMenuOpen] = useState(false);
  const [musicPreview, setMusicPreview] = useState<{
    loading: boolean;
    playing?: boolean;
    ok?: boolean;
    playlistTitle?: string;
    trackCount?: number;
    tracks?: { videoId: string; title: string; author: string }[];
    error?: string;
  }>({ loading: false });

  const sendPreviewVolume = (vol: number) => {
    const win = previewIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: "command", func: "setVolume", args: [vol] }),
      "*"
    );
  };

  useEffect(() => {
    setMusicPreview({ loading: false });
    setTierMenuOpen(false);
  }, [selection]);

  useEffect(() => {
    if (!tierMenuOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (tierDropdownRef.current && !tierDropdownRef.current.contains(e.target as Node)) {
        setTierMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setTierMenuOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [tierMenuOpen]);

  useEffect(() => {
    setStatusMsg(null);
    if (selection.type === "hero" || selection.type === "contact" || selection.type === "music") {
      setHeroDraft(data.settings);
    } else if (selection.type === "aboutSkill") {
      const item =
        selection.id === "new" ? null : data.aboutSkills.find((s) => s.id === selection.id) ?? null;
      setSkillDraft(
        item
          ? {
              iconName: item.iconName,
              label: item.label,
              description: item.description,
              sortOrder: item.sortOrder,
            }
          : { iconName: "Code2", label: "", description: "", sortOrder: data.aboutSkills.length }
      );
    } else if (selection.type === "techStack") {
      const item =
        selection.id === "new" ? null : data.techStacks.find((t) => t.id === selection.id) ?? null;
      setTechDraft(
        item
          ? { name: item.name, logoSvg: item.logoSvg, sortOrder: item.sortOrder }
          : { name: "", logoSvg: "", sortOrder: data.techStacks.length }
      );
    } else if (selection.type === "project") {
      const item =
        selection.id === "new" ? null : data.projects.find((p) => p.id === selection.id) ?? null;
      setProjectDraft(
        item
          ? {
              title: item.title,
              description: item.description,
              images: item.images ?? [],
              tagsText: item.tags.join(", "),
              link: item.link ?? "",
            }
          : { title: "", description: "", images: [], tagsText: "", link: "" }
      );
    } else if (selection.type === "experience") {
      const item =
        selection.id === "new" ? null : data.experiences.find((e) => e.id === selection.id) ?? null;
      setExpDraft(
        item
          ? {
              year: item.year,
              command: item.command,
              title: item.title,
              company: item.company,
              location: item.location,
              description: item.description,
              outputText: item.output.join("\n"),
              image: item.image ?? "",
              skillsText: item.skills.join(", "),
            }
          : {
              year: new Date().getFullYear().toString(),
              command: "role",
              title: "",
              company: "",
              location: "",
              description: "",
              outputText: "",
              image: "",
              skillsText: "",
            }
      );
    } else if (selection.type === "achievement") {
      const item =
        selection.id === "new"
          ? null
          : data.achievements.find((a) => a.id === selection.id) ?? null;
      setAchDraft(
        item
          ? {
              title: item.title,
              event: item.event,
              description: item.description,
              date: item.date,
              image: item.image,
              rank: item.rank,
              tier: item.tier,
            }
          : {
              title: "",
              event: "",
              description: "",
              date: "",
              image: "",
              rank: "1st Winner",
              tier: "gold",
            }
      );
    } else if (selection.type === "legal") {
      const item = data.legalPages.find((l) => l.slug === selection.slug);
      setLegalDraft(
        item
          ? { title: item.title, url: item.url }
          : {
              title: selection.slug === "privacy" ? "Privacy Policy" : "Terms of Service",
              url: "#",
            }
      );
    }
  }, [selection, data]);

  const updateHeroField = <K extends keyof typeof heroDraft>(key: K, value: (typeof heroDraft)[K]) => {
    const next = { ...heroDraft, [key]: value };
    setHeroDraft(next);
    setData((prev) => ({ ...prev, settings: next }));
  };

  // Add-new target for list sections (admin picks existing items directly from the canvas)
  const addTarget: SelectionTarget | null =
    selection.type === "aboutSkill"
      ? { type: "aboutSkill", id: "new" }
      : selection.type === "techStack"
        ? { type: "techStack", id: "new" }
        : selection.type === "project"
          ? { type: "project", id: "new" }
          : selection.type === "experience"
            ? { type: "experience", id: "new" }
            : selection.type === "achievement"
              ? { type: "achievement", id: "new" }
              : null;

  const titleMap: Record<SelectionTarget["type"], { title: string; subtitle: string }> = {
    music: { title: "Dynamic Island", subtitle: "Configure YouTube playlist and playback" },
    hero: { title: "Hero content", subtitle: "Edit text, portrait, and resume link" },
    heroStat: { title: "Hero metric", subtitle: "Edit value and label" },
    aboutSkill: {
      title:
        selection.type === "aboutSkill" && selection.id === "new"
          ? "New expertise"
          : "Expertise",
      subtitle: "Edit title, icon, and description",
    },
    techStack: {
      title:
        selection.type === "techStack" && selection.id === "new" ? "New tech" : "Tech stack",
      subtitle: "Edit name and SVG logo",
    },
    project: {
      title:
        selection.type === "project" && selection.id === "new" ? "New project" : "Project",
      subtitle: "Edit details, tags, and screenshots",
    },
    experience: {
      title:
        selection.type === "experience" && selection.id === "new"
          ? "New experience"
          : "Experience",
      subtitle: "Edit role, company, and highlights",
    },
    achievement: {
      title:
        selection.type === "achievement" && selection.id === "new"
          ? "New medal"
          : "Achievement",
      subtitle: "Edit rank, medal tier, and story",
    },
    contact: { title: "Contact", subtitle: "Edit email and social links" },
    legal: {
      title: selection.type === "legal" ? `Legal · ${selection.slug}` : "Legal",
      subtitle: "Edit footer link title and URL",
    },
  };

  const meta = titleMap[selection.type];

  return (
    <aside className="w-full lg:w-[370px] xl:w-[400px] shrink-0 border-t lg:border-t-0 lg:border-l border-black/8 bg-white text-[#0A0A0B] flex flex-col lg:h-full lg:overflow-hidden">
      {/* Clean Editorial Header (Exact FigCraft Style) */}
      <div className="px-6 py-5 border-b border-black/8 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              style={{ fontFamily: "var(--font-display)" }}
              className="text-[28px] leading-tight text-[#0A0A0B]"
            >
              {meta.title}
            </h2>
            <p className="text-[13px] text-[#71717A] mt-0.5">{meta.subtitle}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0 pt-1">
            {statusMsg && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                  statusMsg.type === "ok"
                    ? "bg-[#0A0A0B] text-white"
                    : "bg-red-600 text-white"
                }`}
              >
                {statusMsg.type === "ok" && <Check size={11} />}
                {statusMsg.text}
              </span>
            )}
            {addTarget && (
              <button
                type="button"
                onClick={() => onSelect(addTarget)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-medium bg-[#0A0A0B] text-white hover:opacity-85 transition-opacity cursor-pointer"
              >
                <Plus size={13} /> New
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Form Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {selection.type === "music" && (() => {
          const parsed = parseYouTubeMusicUrl(heroDraft.musicPlaylistUrl);
          const effectivePlaylistId = parsed.playlistId || heroDraft.musicPlaylistId;
          const effectiveFallbackId = parsed.fallbackVideoId || heroDraft.musicFallbackVideoId;

          const runPreview = async () => {
            if (musicPreview.playing) {
              setMusicPreview((prev) => ({ ...prev, playing: false }));
              return;
            }
            const urlToTest = heroDraft.musicPlaylistUrl.trim() || effectivePlaylistId;
            if (!urlToTest) return;
            setMusicPreview({ loading: true, playing: false });
            try {
              const res = await fetch(`/api/music-preview?url=${encodeURIComponent(urlToTest)}`);
              const json = await res.json();
              if (json.ok) {
                setMusicPreview({
                  loading: false,
                  playing: true,
                  ok: true,
                  playlistTitle: json.playlistTitle,
                  trackCount: json.trackCount,
                  tracks: json.tracks ?? [],
                });
                if (json.fallbackVideoId && !parsed.fallbackVideoId) {
                  updateHeroField("musicFallbackVideoId", json.fallbackVideoId);
                }
              } else {
                setMusicPreview({ loading: false, playing: false, ok: false, error: json.error || "Invalid playlist" });
              }
            } catch {
              setMusicPreview({ loading: false, playing: false, ok: false, error: "Network error verifying playlist" });
            }
          };

          return (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                startTransition(async () => {
                  const res = await saveSiteSettingsAction({
                    musicPlaylistUrl: heroDraft.musicPlaylistUrl.trim(),
                    musicPlaylistId: effectivePlaylistId,
                    musicFallbackVideoId: effectiveFallbackId,
                    musicShuffle: heroDraft.musicShuffle,
                    musicVolume: heroDraft.musicVolume,
                  });
                  if (res.ok) {
                    setData((p) => ({ ...p, settings: res.data }));
                    flash("ok", "Synced");
                  } else flash("err", res.error);
                });
              }}
            >
              <Field label="YouTube playlist link">
                <textarea
                  rows={3}
                  className={TEXTAREA_CLS}
                  value={heroDraft.musicPlaylistUrl}
                  onChange={(e) => {
                    const val = e.target.value;
                    const p = parseYouTubeMusicUrl(val);
                    const next = {
                      ...heroDraft,
                      musicPlaylistUrl: val,
                      musicPlaylistId: p.playlistId,
                      musicFallbackVideoId: p.fallbackVideoId || heroDraft.musicFallbackVideoId,
                    };
                    setHeroDraft(next);
                    setData((prev) => ({ ...prev, settings: next }));
                  }}
                  placeholder="Paste full YouTube or YouTube Music playlist URL..."
                />
              </Field>

              {/* Auto-parsed summary & Test button */}
              <div className="p-3.5 rounded-2xl bg-[#F4F4F0] border border-black/8 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#71717A]">Detected Playlist ID</div>
                    <div className="text-[12.5px] text-[#0A0A0B] truncate">
                      {effectivePlaylistId || "No playlist ID detected yet"}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={musicPreview.loading || !effectivePlaylistId}
                    onClick={runPreview}
                    className={`px-3 py-1.5 rounded-full border text-[12px] font-bold disabled:opacity-40 transition-colors shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                      musicPreview.playing
                        ? "bg-[#0A0A0B] border-[#0A0A0B] text-white"
                        : "bg-white border-black/10 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white"
                    }`}
                  >
                    {musicPreview.loading ? (
                      <LoaderCircle size={13} className="animate-spin" />
                    ) : musicPreview.playing ? (
                      <Square size={11} className="fill-current" />
                    ) : (
                      <Play size={12} className="fill-current" />
                    )}
                    <span>{musicPreview.playing ? "Stop" : "Test"}</span>
                  </button>
                </div>

                {musicPreview.playing && effectivePlaylistId && (
                  <div className="pt-2 border-t border-black/8">
                    <iframe
                      ref={previewIframeRef}
                      title="YouTube playlist audio preview"
                      src={`https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(effectivePlaylistId)}&autoplay=1&rel=0&enablejsapi=1`}
                      allow="autoplay; encrypted-media; picture-in-picture"
                      onLoad={() => {
                        setTimeout(() => sendPreviewVolume(heroDraft.musicVolume), 600);
                        setTimeout(() => sendPreviewVolume(heroDraft.musicVolume), 1500);
                      }}
                      className="w-full h-[156px] rounded-xl border border-black/10 bg-black"
                    />
                  </div>
                )}

                {musicPreview.ok && (
                  <div className="pt-2 border-t border-black/8 space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-bold text-[#0A0A0B] truncate pr-2">
                        {musicPreview.playlistTitle}
                      </span>
                      <span className="text-[#52525B] shrink-0">
                        {musicPreview.trackCount} tracks
                      </span>
                    </div>
                    {musicPreview.tracks && musicPreview.tracks.length > 0 && (
                      <ul className="space-y-1 text-[11.5px] text-[#52525B]">
                        {musicPreview.tracks.slice(0, 3).map((t, i) => (
                          <li key={t.videoId || i} className="truncate">
                            {i + 1}. {t.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {musicPreview.ok === false && (
                  <p className="pt-2 border-t border-black/8 text-[12px] text-red-600">
                    {musicPreview.error}
                  </p>
                )}
              </div>

              {/* Shuffle Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F4F4F0] border border-black/8">
                <div>
                  <div className="text-[13px] font-bold text-[#0A0A0B]">Shuffle on start</div>
                  <div className="text-[12px] text-[#71717A]">Play tracks in random order</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={heroDraft.musicShuffle}
                  onClick={() => updateHeroField("musicShuffle", !heroDraft.musicShuffle)}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                    heroDraft.musicShuffle ? "bg-[#0A0A0B]" : "bg-black/20"
                  }`}
                >
                  <span
                    className={`block w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                      heroDraft.musicShuffle ? "translate-x-[22px]" : "translate-x-[3px]"
                    }`}
                  />
                </button>
              </div>

              {/* Default Volume Slider */}
              <Field label="Default volume" hint={`${heroDraft.musicVolume}%`}>
                <div className="p-3.5 rounded-2xl bg-[#F4F4F0] border border-black/8">
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={heroDraft.musicVolume}
                    onChange={(e) => {
                      const vol = Number(e.target.value);
                      updateHeroField("musicVolume", vol);
                      sendPreviewVolume(vol);
                    }}
                    className="w-full accent-[#0A0A0B] cursor-pointer"
                  />
                </div>
              </Field>

              <ActionBar isPending={isPending} saveLabel="Save Music" />
            </form>
          );
        })()}

        {selection.type === "hero" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const res = await saveSiteSettingsAction({
                  firstName: heroDraft.firstName,
                  lastName: heroDraft.lastName,
                  positionBadge: heroDraft.positionBadge,
                  heroDescription: heroDraft.heroDescription,
                  cvDownloadUrl: heroDraft.cvDownloadUrl,
                  portraitImage: heroDraft.portraitImage,
                });
                if (res.ok) {
                  setData((p) => ({ ...p, settings: res.data }));
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <div className="grid grid-cols-2 gap-3">
              <Field label="First Name">
                <input
                  className={INPUT_CLS}
                  value={heroDraft.firstName}
                  onChange={(e) => updateHeroField("firstName", e.target.value)}
                  required
                />
              </Field>
              <Field label="Last Name">
                <input
                  className={INPUT_CLS}
                  value={heroDraft.lastName}
                  onChange={(e) => updateHeroField("lastName", e.target.value)}
                  required
                />
              </Field>
            </div>
            <Field label="Hero Description">
              <textarea
                rows={4}
                className={TEXTAREA_CLS}
                value={heroDraft.heroDescription}
                onChange={(e) => updateHeroField("heroDescription", e.target.value)}
              />
            </Field>
            <Field label="Resume / CV URL">
              <input
                className={INPUT_CLS}
                value={heroDraft.cvDownloadUrl}
                onChange={(e) => updateHeroField("cvDownloadUrl", e.target.value)}
              />
            </Field>
            <Field label="Portrait Photo">
              <ImageInput
                name="portraitImage"
                value={heroDraft.portraitImage}
                onValueChange={(url) => updateHeroField("portraitImage", url)}
                maxWidth={960}
              />
            </Field>
            <ActionBar isPending={isPending} saveLabel="Save Hero" />
          </form>
        )}

        {selection.type === "aboutSkill" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const id = selection.id === "new" ? null : selection.id;
                const res = await saveAboutSkillAction(id, skillDraft);
                if (res.ok) {
                  setData((p) => ({
                    ...p,
                    aboutSkills: id
                      ? p.aboutSkills.map((s) => (s.id === id ? res.data : s))
                      : [...p.aboutSkills, res.data],
                  }));
                  onSelect({ type: "aboutSkill", id: res.data.id });
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <Field label="Title">
              <input
                className={INPUT_CLS}
                value={skillDraft.label}
                onChange={(e) => setSkillDraft({ ...skillDraft, label: e.target.value })}
                required
              />
            </Field>
            <Field label="Icon Name" hint="Lucide icon">
              <input
                className={INPUT_CLS}
                value={skillDraft.iconName}
                onChange={(e) => setSkillDraft({ ...skillDraft, iconName: e.target.value })}
                required
              />
            </Field>
            <Field label="Description">
              <textarea
                rows={4}
                className={TEXTAREA_CLS}
                value={skillDraft.description}
                onChange={(e) => setSkillDraft({ ...skillDraft, description: e.target.value })}
                required
              />
            </Field>
            {selection.id !== "new" && (() => {
              const idx = data.aboutSkills.findIndex((s) => s.id === selection.id);
              if (idx < 0) return null;
              const moveSkill = (dir: -1 | 1) => {
                const targetIdx = idx + dir;
                if (targetIdx < 0 || targetIdx >= data.aboutSkills.length) return;
                const next = [...data.aboutSkills];
                [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
                const normalized = next.map((s, i) => ({ ...s, sortOrder: i }));
                setData((p) => ({ ...p, aboutSkills: normalized }));
                setSkillDraft((prev) => ({ ...prev, sortOrder: targetIdx }));
                startTransition(async () => {
                  const res = await reorderAboutSkillsAction(normalized.map((s) => s.id));
                  if (res.ok) flash("ok", "Reordered");
                  else flash("err", res.error);
                });
              };
              return (
                <Field label="Position">
                  <div className="p-3 rounded-2xl bg-[#F4F4F0] border border-black/8 flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#0A0A0B] pl-1">
                      Item {idx + 1} of {data.aboutSkills.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isPending || idx === 0}
                        onClick={() => moveSkill(-1)}
                        aria-label="Move up"
                        title="Move up"
                        className="w-8 h-8 rounded-full bg-white border border-black/10 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white flex items-center justify-center transition-colors disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={isPending || idx === data.aboutSkills.length - 1}
                        onClick={() => moveSkill(1)}
                        aria-label="Move down"
                        title="Move down"
                        className="w-8 h-8 rounded-full bg-white border border-black/10 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white flex items-center justify-center transition-colors disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>
                  </div>
                </Field>
              );
            })()}
            <ActionBar
              isPending={isPending}
              saveLabel="Save Expertise"
              onDelete={
                selection.id !== "new"
                  ? () => {
                      const id = selection.id as number;
                      startTransition(async () => {
                        const res = await deleteAboutSkillAction(id);
                        if (res.ok) {
                          setData((p) => ({
                            ...p,
                            aboutSkills: p.aboutSkills.filter((s) => s.id !== id),
                          }));
                          onSelect({ type: "hero" });
                          flash("ok", "Deleted");
                        } else flash("err", res.error);
                      });
                    }
                  : undefined
              }
            />
          </form>
        )}

        {selection.type === "techStack" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const id = selection.id === "new" ? null : selection.id;
                const res = await saveTechStackAction(id, techDraft);
                if (res.ok) {
                  setData((p) => ({
                    ...p,
                    techStacks: id
                      ? p.techStacks.map((t) => (t.id === id ? res.data : t))
                      : [...p.techStacks, res.data],
                  }));
                  onSelect({ type: "techStack", id: res.data.id });
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <Field label="Technology Name">
              <input
                className={INPUT_CLS}
                value={techDraft.name}
                onChange={(e) => setTechDraft({ ...techDraft, name: e.target.value })}
                required
              />
            </Field>
            <Field label="Logo SVG Markup">
              <textarea
                rows={5}
                className={`${TEXTAREA_CLS} font-mono text-[12px]`}
                value={techDraft.logoSvg}
                onChange={(e) => setTechDraft({ ...techDraft, logoSvg: e.target.value })}
                placeholder="<svg ...>...</svg>"
              />
            </Field>
            {selection.id !== "new" && (() => {
              const idx = data.techStacks.findIndex((t) => t.id === selection.id);
              if (idx < 0) return null;
              const moveTech = (dir: -1 | 1) => {
                const targetIdx = idx + dir;
                if (targetIdx < 0 || targetIdx >= data.techStacks.length) return;
                const next = [...data.techStacks];
                [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
                const normalized = next.map((t, i) => ({ ...t, sortOrder: i }));
                setData((p) => ({ ...p, techStacks: normalized }));
                setTechDraft((prev) => ({ ...prev, sortOrder: targetIdx }));
                startTransition(async () => {
                  const res = await reorderTechStacksAction(normalized.map((t) => t.id));
                  if (res.ok) flash("ok", "Reordered");
                  else flash("err", res.error);
                });
              };
              return (
                <Field label="Position">
                  <div className="p-3 rounded-2xl bg-[#F4F4F0] border border-black/8 flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#0A0A0B] pl-1">
                      Item {idx + 1} of {data.techStacks.length}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isPending || idx === 0}
                        onClick={() => moveTech(-1)}
                        aria-label="Move left"
                        title="Move left"
                        className="w-8 h-8 rounded-full bg-white border border-black/10 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white flex items-center justify-center transition-colors disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowLeft size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={isPending || idx === data.techStacks.length - 1}
                        onClick={() => moveTech(1)}
                        aria-label="Move right"
                        title="Move right"
                        className="w-8 h-8 rounded-full bg-white border border-black/10 text-[#0A0A0B] hover:bg-[#0A0A0B] hover:text-white flex items-center justify-center transition-colors disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </Field>
              );
            })()}
            <ActionBar
              isPending={isPending}
              saveLabel="Save Tech"
              onDelete={
                selection.id !== "new"
                  ? () => {
                      const id = selection.id as number;
                      startTransition(async () => {
                        const res = await deleteTechStackAction(id);
                        if (res.ok) {
                          setData((p) => ({
                            ...p,
                            techStacks: p.techStacks.filter((t) => t.id !== id),
                          }));
                          onSelect({ type: "hero" });
                          flash("ok", "Deleted");
                        } else flash("err", res.error);
                      });
                    }
                  : undefined
              }
            />
          </form>
        )}

        {selection.type === "project" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const id = selection.id === "new" ? null : selection.id;
                const tags = projectDraft.tagsText
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean);
                const res = await saveProjectAction(id, {
                  title: projectDraft.title,
                  description: projectDraft.description,
                  images: projectDraft.images,
                  tags,
                  link: projectDraft.link.trim() || null,
                });
                if (res.ok) {
                  setData((p) => ({
                    ...p,
                    projects: id
                      ? p.projects.map((pr) => (pr.id === id ? res.data : pr))
                      : [res.data, ...p.projects],
                  }));
                  onSelect({ type: "project", id: res.data.id });
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <Field label="Project Title">
              <input
                className={INPUT_CLS}
                value={projectDraft.title}
                onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })}
                required
              />
            </Field>
            <Field label="Description">
              <textarea
                rows={4}
                className={TEXTAREA_CLS}
                value={projectDraft.description}
                onChange={(e) => setProjectDraft({ ...projectDraft, description: e.target.value })}
                required
              />
            </Field>
            <Field label="Tags" hint="Comma separated">
              <input
                className={INPUT_CLS}
                value={projectDraft.tagsText}
                onChange={(e) => setProjectDraft({ ...projectDraft, tagsText: e.target.value })}
                placeholder="Next.js, Laravel, Postgres"
              />
            </Field>
            <Field label="Project / Repo URL">
              <input
                className={INPUT_CLS}
                value={projectDraft.link}
                onChange={(e) => setProjectDraft({ ...projectDraft, link: e.target.value })}
                placeholder="https://..."
              />
            </Field>
            <Field label="Screenshots">
              <ImageListInput
                name="images"
                value={projectDraft.images}
                onValueChange={(imgs) => setProjectDraft({ ...projectDraft, images: imgs })}
              />
            </Field>
            <ActionBar
              isPending={isPending}
              saveLabel="Save Project"
              onDelete={
                selection.id !== "new"
                  ? () => {
                      const id = selection.id as number;
                      startTransition(async () => {
                        const res = await deleteProjectAction(id);
                        if (res.ok) {
                          setData((p) => ({
                            ...p,
                            projects: p.projects.filter((pr) => pr.id !== id),
                          }));
                          onSelect({ type: "hero" });
                          flash("ok", "Deleted");
                        } else flash("err", res.error);
                      });
                    }
                  : undefined
              }
            />
          </form>
        )}

        {selection.type === "experience" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const id = selection.id === "new" ? null : selection.id;
                const output = expDraft.outputText
                  .split("\n")
                  .map((l) => l.trim())
                  .filter(Boolean);
                const skills = expDraft.skillsText
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
                const res = await saveExperienceAction(id, {
                  year: expDraft.year,
                  command: expDraft.command || "role",
                  title: expDraft.title,
                  company: expDraft.company,
                  location: expDraft.location,
                  description: expDraft.description,
                  output,
                  image: expDraft.image.trim() || null,
                  skills,
                });
                if (res.ok) {
                  setData((p) => ({
                    ...p,
                    experiences: id
                      ? p.experiences.map((ex) => (ex.id === id ? res.data : ex))
                      : [res.data, ...p.experiences],
                  }));
                  onSelect({ type: "experience", id: res.data.id });
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <Field label="Role Title">
              <input
                className={INPUT_CLS}
                value={expDraft.title}
                onChange={(e) => setExpDraft({ ...expDraft, title: e.target.value })}
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Company">
                <input
                  className={INPUT_CLS}
                  value={expDraft.company}
                  onChange={(e) => setExpDraft({ ...expDraft, company: e.target.value })}
                  required
                />
              </Field>
              <Field label="Year">
                <input
                  className={INPUT_CLS}
                  value={expDraft.year}
                  onChange={(e) => setExpDraft({ ...expDraft, year: e.target.value })}
                  required
                />
              </Field>
            </div>
            <Field label="Location">
              <input
                className={INPUT_CLS}
                value={expDraft.location}
                onChange={(e) => setExpDraft({ ...expDraft, location: e.target.value })}
                required
              />
            </Field>
            <Field label="Summary">
              <textarea
                rows={3}
                className={TEXTAREA_CLS}
                value={expDraft.description}
                onChange={(e) => setExpDraft({ ...expDraft, description: e.target.value })}
                required
              />
            </Field>
            <Field label="Highlights" hint="One per line">
              <textarea
                rows={3}
                className={TEXTAREA_CLS}
                value={expDraft.outputText}
                onChange={(e) => setExpDraft({ ...expDraft, outputText: e.target.value })}
              />
            </Field>
            <Field label="Skills" hint="Comma separated">
              <input
                className={INPUT_CLS}
                value={expDraft.skillsText}
                onChange={(e) => setExpDraft({ ...expDraft, skillsText: e.target.value })}
              />
            </Field>
            <Field label="Role Photo">
              <ImageInput
                name="expImage"
                value={expDraft.image}
                onValueChange={(url) => setExpDraft({ ...expDraft, image: url })}
              />
            </Field>
            <ActionBar
              isPending={isPending}
              saveLabel="Save Role"
              onDelete={
                selection.id !== "new"
                  ? () => {
                      const id = selection.id as number;
                      startTransition(async () => {
                        const res = await deleteExperienceAction(id);
                        if (res.ok) {
                          setData((p) => ({
                            ...p,
                            experiences: p.experiences.filter((ex) => ex.id !== id),
                          }));
                          onSelect({ type: "hero" });
                          flash("ok", "Deleted");
                        } else flash("err", res.error);
                      });
                    }
                  : undefined
              }
            />
          </form>
        )}

        {selection.type === "achievement" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const id = selection.id === "new" ? null : selection.id;
                const res = await saveAchievementAction(id, achDraft);
                if (res.ok) {
                  setData((p) => ({
                    ...p,
                    achievements: id
                      ? p.achievements.map((a) => (a.id === id ? res.data : a))
                      : [res.data, ...p.achievements],
                  }));
                  onSelect({ type: "achievement", id: res.data.id });
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <Field label="Title">
              <input
                className={INPUT_CLS}
                value={achDraft.title}
                onChange={(e) => setAchDraft({ ...achDraft, title: e.target.value })}
                required
              />
            </Field>
            <Field label="Event / Competition">
              <input
                className={INPUT_CLS}
                value={achDraft.event}
                onChange={(e) => setAchDraft({ ...achDraft, event: e.target.value })}
                required
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Rank">
                <input
                  className={INPUT_CLS}
                  value={achDraft.rank}
                  onChange={(e) => setAchDraft({ ...achDraft, rank: e.target.value })}
                  required
                />
              </Field>
              <Field label="Date">
                <input
                  className={INPUT_CLS}
                  value={achDraft.date}
                  onChange={(e) => setAchDraft({ ...achDraft, date: e.target.value })}
                  required
                />
              </Field>
            </div>
            <Field label="3D Medal Tier">
              <div ref={tierDropdownRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={tierMenuOpen}
                  onClick={() => setTierMenuOpen((prev) => !prev)}
                  className={`${INPUT_CLS} flex items-center justify-between gap-2 text-left cursor-pointer`}
                >
                  <span>
                    {TIER_OPTIONS.find((o) => o.value === achDraft.tier)?.label ?? achDraft.tier}
                  </span>
                  <ChevronDown
                    size={15}
                    className={`text-[#52525B] shrink-0 transition-transform duration-200 ${
                      tierMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {tierMenuOpen && (
                  <div
                    role="listbox"
                    className="absolute left-0 right-0 top-[calc(100%+6px)] rounded-[20px] bg-white border border-black/10 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.14)] z-50"
                  >
                    {TIER_OPTIONS.map((opt) => {
                      const active = opt.value === achDraft.tier;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onClick={() => {
                            setAchDraft({ ...achDraft, tier: opt.value });
                            setTierMenuOpen(false);
                          }}
                          className={`w-full px-3.5 py-2 rounded-xl text-[13px] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            active
                              ? "bg-[#0A0A0B] text-white"
                              : "text-[#3F3F46] hover:bg-[#F4F4F0] hover:text-[#0A0A0B]"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <Check size={14} />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </Field>
            <Field label="Story">
              <textarea
                rows={4}
                className={TEXTAREA_CLS}
                value={achDraft.description}
                onChange={(e) => setAchDraft({ ...achDraft, description: e.target.value })}
                required
              />
            </Field>
            <Field label="Photo / Certificate">
              <ImageInput
                name="achImage"
                value={achDraft.image}
                onValueChange={(url) => setAchDraft({ ...achDraft, image: url })}
              />
            </Field>
            <ActionBar
              isPending={isPending}
              saveLabel="Save Medal"
              onDelete={
                selection.id !== "new"
                  ? () => {
                      const id = selection.id as number;
                      startTransition(async () => {
                        const res = await deleteAchievementAction(id);
                        if (res.ok) {
                          setData((p) => ({
                            ...p,
                            achievements: p.achievements.filter((a) => a.id !== id),
                          }));
                          onSelect({ type: "hero" });
                          flash("ok", "Deleted");
                        } else flash("err", res.error);
                      });
                    }
                  : undefined
              }
            />
          </form>
        )}

        {selection.type === "contact" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const res = await saveSiteSettingsAction({
                  emailUrl: heroDraft.emailUrl,
                  githubUrl: heroDraft.githubUrl,
                  linkedinUrl: heroDraft.linkedinUrl,
                });
                if (res.ok) {
                  setData((p) => ({ ...p, settings: res.data }));
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <Field label="Email Address">
              <input
                className={INPUT_CLS}
                value={heroDraft.emailUrl}
                onChange={(e) => updateHeroField("emailUrl", e.target.value)}
                placeholder="you@domain.com"
              />
            </Field>
            <Field label="GitHub URL">
              <input
                className={INPUT_CLS}
                value={heroDraft.githubUrl}
                onChange={(e) => updateHeroField("githubUrl", e.target.value)}
                placeholder="https://github.com/..."
              />
            </Field>
            <Field label="LinkedIn URL">
              <input
                className={INPUT_CLS}
                value={heroDraft.linkedinUrl}
                onChange={(e) => updateHeroField("linkedinUrl", e.target.value)}
                placeholder="https://linkedin.com/in/..."
              />
            </Field>
            <ActionBar isPending={isPending} saveLabel="Save Contact" />
          </form>
        )}

        {selection.type === "legal" && (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const res = await saveLegalPageAction(selection.slug, legalDraft);
                if (res.ok) {
                  setData((p) => {
                    const exists = p.legalPages.some((l) => l.slug === selection.slug);
                    return {
                      ...p,
                      legalPages: exists
                        ? p.legalPages.map((l) => (l.slug === selection.slug ? res.data : l))
                        : [...p.legalPages, res.data],
                    };
                  });
                  flash("ok", "Synced");
                } else flash("err", res.error);
              });
            }}
          >
            <Field label="Link Title">
              <input
                className={INPUT_CLS}
                value={legalDraft.title}
                onChange={(e) => setLegalDraft({ ...legalDraft, title: e.target.value })}
                required
              />
            </Field>
            <Field label="Document URL">
              <input
                className={INPUT_CLS}
                value={legalDraft.url}
                onChange={(e) => setLegalDraft({ ...legalDraft, url: e.target.value })}
                required
              />
            </Field>
            <ActionBar isPending={isPending} saveLabel="Save Legal Link" />
          </form>
        )}
      </div>
    </aside>
  );
}
