import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { FullScreenLoader } from "@/components/layout/FullScreenLoader";

/**
 * Must be used INSIDE a ProtectedRoute (so a session is guaranteed).
 *
 * mode="require-complete": for app routes that need a finished profile.
 *   Incomplete profiles are sent to /onboarding.
 * mode="onboarding": for the /onboarding route itself.
 *   Already-complete profiles are sent to /dashboard.
 */
export function ProfileCompletionRoute({
  mode,
}: {
  mode: "require-complete" | "onboarding";
}) {
  const { profile, isInitializing } = useAuth();

  if (isInitializing) {
    return <FullScreenLoader />;
  }

  const completion = profile?.profile_completion ?? 0;

  if (mode === "require-complete" && completion < 100) {
    return <Navigate to="/onboarding" replace />;
  }

  if (mode === "onboarding" && completion >= 100) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}
