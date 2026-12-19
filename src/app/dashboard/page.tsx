import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  siteSettings,
  heroStats,
  aboutSkills,
  techStacks,
  projects,
  experiences,
  achievements,
  legalPages,
  type SiteSettings,
} from "@/db/schema";
import { VisualEditorShell } from "@/components/studio/VisualEditorShell";

export const dynamic = "force-dynamic";

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  firstName: "Dzikri",
  lastName: "Murtadlo",
  heroDescription: "",
  cvDownloadUrl: "#",
  positionBadge: "BE",
  portraitImage: "",
  githubUrl: "#",
  linkedinUrl: "#",
  emailUrl: "",
  musicPlaylistUrl: "",
  musicPlaylistId: "",
  musicFallbackVideoId: "",
  musicShuffle: false,
  musicVolume: 70,
  updatedAt: null,
};

export default async function DashboardStudioPage() {
  const [
    settingsRows,
    statsRows,
    skillsRows,
    stackRows,
    projectRows,
    experienceRows,
    achievementRows,
    legalRows,
  ] = await Promise.all([
    db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1),
    db.select().from(heroStats).orderBy(asc(heroStats.sortOrder), asc(heroStats.id)),
    db.select().from(aboutSkills).orderBy(asc(aboutSkills.sortOrder), asc(aboutSkills.id)),
    db.select().from(techStacks).orderBy(asc(techStacks.sortOrder), asc(techStacks.id)),
    db.select().from(projects).orderBy(desc(projects.id)),
    db.select().from(experiences).orderBy(desc(experiences.id)),
    db.select().from(achievements).orderBy(desc(achievements.id)),
    db.select().from(legalPages).orderBy(asc(legalPages.slug)),
  ]);

  return (
    <VisualEditorShell
      initialData={{
        settings: settingsRows[0] ?? DEFAULT_SETTINGS,
        heroStats: statsRows,
        aboutSkills: skillsRows,
        techStacks: stackRows,
        projects: projectRows,
        experiences: experienceRows,
        achievements: achievementRows,
        legalPages: legalRows,
      }}
    />
  );
}
