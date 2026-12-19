"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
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
  type HeroStat,
  type AboutSkill,
  type TechStack,
  type Project,
  type Experience,
  type Achievement,
  type LegalPage,
} from "@/db/schema";
import { PORTFOLIO_PATHS, revalidatePortfolio } from "@/lib/revalidate-portfolio";

type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string };

async function syncAll() {
  revalidatePath("/dashboard");
  await revalidatePortfolio([PORTFOLIO_PATHS.home, PORTFOLIO_PATHS.privateRepo]);
}

// 1. Site Settings (Hero Identity, Portrait, Socials & Contact)
export async function saveSiteSettingsAction(
  payload: Partial<Omit<SiteSettings, "id" | "updatedAt">>
): Promise<ActionResult<SiteSettings>> {
  try {
    const existing = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    let saved: SiteSettings;
    if (existing.length === 0) {
      const [inserted] = await db
        .insert(siteSettings)
        .values({ id: 1, ...payload, updatedAt: new Date() })
        .returning();
      saved = inserted;
    } else {
      const [updated] = await db
        .update(siteSettings)
        .set({ ...payload, updatedAt: new Date() })
        .where(eq(siteSettings.id, 1))
        .returning();
      saved = updated;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save settings" };
  }
}

// 2. Hero Stats
export async function saveHeroStatAction(
  id: number | null,
  payload: { val: string; label: string; description: string; sortOrder: number }
): Promise<ActionResult<HeroStat>> {
  try {
    let saved: HeroStat;
    if (id) {
      const [row] = await db
        .update(heroStats)
        .set(payload)
        .where(eq(heroStats.id, id))
        .returning();
      saved = row;
    } else {
      const [row] = await db.insert(heroStats).values(payload).returning();
      saved = row;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save stat" };
  }
}

export async function deleteHeroStatAction(id: number): Promise<ActionResult> {
  try {
    await db.delete(heroStats).where(eq(heroStats.id, id));
    await syncAll();
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete stat" };
  }
}

// 3. About Skills (Expertise)
export async function saveAboutSkillAction(
  id: number | null,
  payload: { iconName: string; label: string; description: string; sortOrder: number }
): Promise<ActionResult<AboutSkill>> {
  try {
    let saved: AboutSkill;
    if (id) {
      const [row] = await db
        .update(aboutSkills)
        .set(payload)
        .where(eq(aboutSkills.id, id))
        .returning();
      saved = row;
    } else {
      const [row] = await db.insert(aboutSkills).values(payload).returning();
      saved = row;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save expertise" };
  }
}

export async function deleteAboutSkillAction(id: number): Promise<ActionResult> {
  try {
    await db.delete(aboutSkills).where(eq(aboutSkills.id, id));
    await syncAll();
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete expertise" };
  }
}

// 4. Tech Stacks
export async function saveTechStackAction(
  id: number | null,
  payload: { name: string; logoSvg: string; sortOrder: number }
): Promise<ActionResult<TechStack>> {
  try {
    let saved: TechStack;
    if (id) {
      const [row] = await db
        .update(techStacks)
        .set(payload)
        .where(eq(techStacks.id, id))
        .returning();
      saved = row;
    } else {
      const [row] = await db.insert(techStacks).values(payload).returning();
      saved = row;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save tech stack" };
  }
}

export async function deleteTechStackAction(id: number): Promise<ActionResult> {
  try {
    await db.delete(techStacks).where(eq(techStacks.id, id));
    await syncAll();
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete tech stack" };
  }
}

// 5. Projects
export async function saveProjectAction(
  id: number | null,
  payload: {
    title: string;
    description: string;
    images: string[];
    tags: string[];
    link: string | null;
  }
): Promise<ActionResult<Project>> {
  try {
    let saved: Project;
    if (id) {
      const [row] = await db
        .update(projects)
        .set(payload)
        .where(eq(projects.id, id))
        .returning();
      saved = row;
    } else {
      const [row] = await db.insert(projects).values(payload).returning();
      saved = row;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save project" };
  }
}

export async function deleteProjectAction(id: number): Promise<ActionResult> {
  try {
    await db.delete(projects).where(eq(projects.id, id));
    await syncAll();
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete project" };
  }
}

// 6. Experiences
export async function saveExperienceAction(
  id: number | null,
  payload: {
    year: string;
    command: string;
    title: string;
    company: string;
    location: string;
    description: string;
    output: string[];
    image: string | null;
    skills: string[];
  }
): Promise<ActionResult<Experience>> {
  try {
    let saved: Experience;
    if (id) {
      const [row] = await db
        .update(experiences)
        .set(payload)
        .where(eq(experiences.id, id))
        .returning();
      saved = row;
    } else {
      const [row] = await db.insert(experiences).values(payload).returning();
      saved = row;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save experience" };
  }
}

export async function deleteExperienceAction(id: number): Promise<ActionResult> {
  try {
    await db.delete(experiences).where(eq(experiences.id, id));
    await syncAll();
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete experience" };
  }
}

// 7. Achievements
export async function saveAchievementAction(
  id: number | null,
  payload: {
    title: string;
    event: string;
    description: string;
    date: string;
    image: string;
    rank: string;
    tier: string;
  }
): Promise<ActionResult<Achievement>> {
  try {
    let saved: Achievement;
    if (id) {
      const [row] = await db
        .update(achievements)
        .set(payload)
        .where(eq(achievements.id, id))
        .returning();
      saved = row;
    } else {
      const [row] = await db.insert(achievements).values(payload).returning();
      saved = row;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save achievement" };
  }
}

export async function deleteAchievementAction(id: number): Promise<ActionResult> {
  try {
    await db.delete(achievements).where(eq(achievements.id, id));
    await syncAll();
    return { ok: true, data: null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to delete achievement" };
  }
}

// 8. Legal Pages
export async function saveLegalPageAction(
  slug: string,
  payload: { title: string; url: string }
): Promise<ActionResult<LegalPage>> {
  try {
    const existing = await db.select().from(legalPages).where(eq(legalPages.slug, slug)).limit(1);
    let saved: LegalPage;
    if (existing.length === 0) {
      const [row] = await db
        .insert(legalPages)
        .values({ slug, ...payload, updatedAt: new Date() })
        .returning();
      saved = row;
    } else {
      const [row] = await db
        .update(legalPages)
        .set({ ...payload, updatedAt: new Date() })
        .where(eq(legalPages.slug, slug))
        .returning();
      saved = row;
    }
    await syncAll();
    return { ok: true, data: saved };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Failed to save legal page" };
  }
}
