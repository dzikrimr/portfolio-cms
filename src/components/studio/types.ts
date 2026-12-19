import type {
  SiteSettings,
  HeroStat,
  AboutSkill,
  TechStack,
  Project,
  Experience,
  Achievement,
  LegalPage,
} from "@/db/schema";

export interface StudioData {
  settings: SiteSettings;
  heroStats: HeroStat[];
  aboutSkills: AboutSkill[];
  techStacks: TechStack[];
  projects: Project[];
  experiences: Experience[];
  achievements: Achievement[];
  legalPages: LegalPage[];
}

export type SelectionTarget =
  | { type: "music" }
  | { type: "hero" }
  | { type: "heroStat"; id: number | "new" }
  | { type: "aboutSkill"; id: number | "new" }
  | { type: "techStack"; id: number | "new" }
  | { type: "project"; id: number | "new" }
  | { type: "experience"; id: number | "new" }
  | { type: "achievement"; id: number | "new" }
  | { type: "contact" }
  | { type: "legal"; slug: string };
