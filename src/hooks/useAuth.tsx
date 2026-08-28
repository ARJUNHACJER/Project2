import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { ensureProfileExists } from "@/lib/auth";
import type { Profile } from "@/types/database";

type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  /** True until the initial session + profile check has completed. */
  isInitializing: boolean;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const loadProfileForSession = useCallback(async (userId: string) => {
    try {
      const row = await ensureProfileExists(userId);
      setProfile(row);
    } catch {
      setProfile(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return;
    await loadProfileForSession(session.user.id);
  }, [session, loadProfileForSession]);

  useEffect(() => {
    let isMounted = true;

    async function init() {
      const {
        data: { session: currentSession },
      } = await supabase.auth.getSession();

      if (!isMounted) return;
      setSession(currentSession);

      if (currentSession?.user) {
        await loadProfileForSession(currentSession.user.id);
      }

      if (isMounted) setIsInitializing(false);
    }

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!isMounted) return;
      setSession(newSession);

      if (newSession?.user) {
        await loadProfileForSession(newSession.user.id);
      } else {
        setProfile(null);
      }
      setIsInitializing(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfileForSession]);

  return (
    <AuthContext.Provider
      value={{ session, profile, isInitializing, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
