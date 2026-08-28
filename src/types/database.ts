export type Profile = {
  id: string;
  college: string | null;
  branch: string | null;
  year: string | null;
  career_goal: string | null;
  skills: string[] | null;
  profile_completion: number;
  created_at: string;
  updated_at: string;
};

export type ProfileUpdate = Partial<Omit<Profile, "id" | "created_at">>;

// Minimal typed schema for the Supabase client. Extend as more tables
// are added in later parts of the project.
export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: ProfileUpdate;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
