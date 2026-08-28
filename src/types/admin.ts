// Types for Part 4. Same caveat as Part 3's types.ts: field names mirror the
// brief and Parts 1-3 vocabulary, but I don't have your actual Supabase
// schema — reconcile column names before running the migration.

export type SavedItemType =
  | "opportunity"
  | "event"
  | "project"
  | "resource"
  | "benefit";

export interface SavedItem {
  id: string;
  user_id: string;
  item_type: SavedItemType;
  item_id: string;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  college: string | null;
  branch: string | null;
  year: string | null;
  career_goal: string | null;
  bio: string | null;
  role: "student" | "admin";
  profile_completion: number; // 0-100, computed server-side or by trigger
}

export interface RoadmapProgressEntry {
  id: string;
  user_id: string;
  career_path_id: string;
  stage: "beginner" | "intermediate" | "advanced";
  item_label: string;
  completed: boolean;
}

export interface Achievement {
  id: string;
  user_id: string;
  title: string;
  kind: "achievement" | "certificate";
  issued_at: string;
  issuer: string | null;
}

export interface EventParticipation {
  id: string;
  event_id: string;
  event_title: string;
  event_date: string;
}

// --- Admin ---

export type AdminEntityKey =
  | "events"
  | "announcements"
  | "opportunities"
  | "projects"
  | "benefits"
  | "resources"
  | "career_paths"
  | "users";

export type AdminFieldType = "text" | "textarea" | "select" | "date" | "boolean" | "url";

export interface AdminFieldConfig {
  key: string;
  label: string;
  type: AdminFieldType;
  options?: string[]; // for "select"
  required?: boolean;
}

export interface AdminEntityConfig {
  key: AdminEntityKey;
  table: string;
  label: string; // "Opportunities"
  singular: string; // "Opportunity"
  columns: { key: string; label: string }[]; // table view columns
  fields: AdminFieldConfig[]; // create/edit form fields
  hasPublishToggle: boolean;
  hasSourceBadge?: boolean; // opportunities only, for now
}
