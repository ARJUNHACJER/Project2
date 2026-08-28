// Shared types for Career, Projects, Benefits, Resources, Toolkit.
// Adjust field names to match your actual Supabase schema if they differ —
// these mirror the shape implied by the Part 3 brief.

export interface CareerPath {
  id: string;
  slug: string;
  title: string;
  summary: string; // one-liner for the grid card
  who_its_for: string;
  prerequisites: string[];
  project_ideas: string[];
  progression: {
    beginner: string[];
    intermediate: string[];
    advanced: string[];
  };
  core_skills: string[];
  roadmap_url: string; // roadmap.sh link
}

export type ProjectDifficulty = "beginner" | "intermediate" | "advanced";

export interface Project {
  id: string;
  title: string;
  description: string;
  difficulty: ProjectDifficulty;
  skills: string[];
  technologies: string[];
  what_youll_learn: string[];
  career_path_id: string | null;
  roadmap_url: string | null;
  resources: { label: string; url: string }[];
}

export type BenefitCategory =
  | "Developer Tools"
  | "Cloud"
  | "AI"
  | "Design"
  | "Productivity"
  | "Learning"
  | "Career";

export interface Benefit {
  id: string;
  provider: string;
  benefit: string;
  category: BenefitCategory;
  eligibility: string;
  provider_url: string;
  last_verified_at: string; // ISO timestamp, from Supabase
}

export type ResourceCategory =
  | "Learn"
  | "Build"
  | "Career"
  | "Developer"
  | "Student Life";

export interface Resource {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  url: string;
  source: string; // e.g. "freeCodeCamp", "MDN"
}

// Assumed to already exist from Part 1/2 — included here only so this
// file's imports resolve. Delete if you already have a canonical Opportunity
// type elsewhere and just point the import at that instead.
export interface Opportunity {
  id: string;
  title: string;
  type: string;
  deadline: string | null;
  career_path_id: string | null;
}

export type ToolkitSection = "resume" | "portfolio" | "github" | "linkedin";

export interface ToolkitItem {
  key: string; // stable id, e.g. "resume.one_page"
  section: ToolkitSection;
  label: string;
  helpText?: string;
  externalLink?: { label: string; url: string };
}

export interface ToolkitProgress {
  id: string;
  user_id: string;
  item_key: string;
  checked: boolean;
}
