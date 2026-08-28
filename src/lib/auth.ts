import { supabase } from "@/lib/supabase";
import type { Profile } from "@/types/database";

export type AuthResult<T> =
  | { data: T; error: null }
  | { data: null; error: string };

/**
 * Fetch the profile row for a user. Returns null (not an error) when the
 * row simply doesn't exist yet, which is expected right after first signup
 * or first OAuth login.
 */
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Ensure a profiles row exists for the given user. Safe to call
 * repeatedly (e.g. on every OAuth callback / session restore) because it
 * upserts on the primary key rather than blindly inserting.
 */
export async function ensureProfileExists(userId: string): Promise<Profile> {
  const existing = await getProfile(userId);
  if (existing) return existing;

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        profile_completion: 0,
      },
      { onConflict: "id" }
    )
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function signUpWithEmail(
  email: string,
  password: string
): Promise<AuthResult<{ needsEmailConfirmation: boolean }>> {
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { data: null, error: error.message };
  }

  // If email confirmation is required, Supabase returns a user but no
  // active session. We still try to create the profile row up front so
  // it's ready the moment the user confirms and logs in — but if RLS
  // blocks it (no session yet), that's fine; it will be created on first
  // authenticated load via ensureProfileExists.
  if (data.session && data.user) {
    try {
      await ensureProfileExists(data.user.id);
    } catch {
      // Non-fatal: profile will be created on next authenticated load.
    }
  }

  const needsEmailConfirmation = !data.session;
  return { data: { needsEmailConfirmation }, error: null };
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult<{ userId: string }>> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { data: null, error: error.message };
  }
  if (!data.user) {
    return { data: null, error: "Login failed. Please try again." };
  }

  return { data: { userId: data.user.id }, error: null };
}

export async function signInWithGoogle(): Promise<AuthResult<null>> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/dashboard`,
    },
  });

  if (error) {
    return { data: null, error: error.message };
  }
  return { data: null, error: null };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}
