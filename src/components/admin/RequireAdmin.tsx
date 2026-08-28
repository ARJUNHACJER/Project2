import { ReactNode, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";

/**
 * Client-side gate for the admin UI. This is convenience/UX only — it stops
 * a non-admin from seeing the admin nav and screens, but it grants no real
 * access. The actual enforcement is Postgres RLS (see
 * supabase/migrations/0004_part4_rls.sql): every admin-write policy checks
 * profiles.role = 'admin' server-side, so a non-admin session gets a
 * rejected mutation even if they hit an admin URL directly or forge a
 * request. Do not treat this component as a security boundary on its own.
 */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [status, setStatus] = useState<"checking" | "admin" | "not-admin">("checking");

  useEffect(() => {
    if (!session?.user.id) {
      setStatus("not-admin");
      return;
    }
    let cancelled = false;
    supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        setStatus(data?.role === "admin" ? "admin" : "not-admin");
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user.id]);

  if (status === "checking") {
    return <div className="p-8 text-sm text-muted-foreground">Checking access…</div>;
  }
  if (status === "not-admin") {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}
