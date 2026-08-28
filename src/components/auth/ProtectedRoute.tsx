import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { FullScreenLoader } from "@/components/layout/FullScreenLoader";

/**
 * Guards any route that requires an authenticated session.
 * Renders nothing but a loader until the initial auth check resolves,
 * so protected content is never briefly visible to a logged-out user.
 */
export function ProtectedRoute() {
  const { session, isInitializing } = useAuth();

  if (isInitializing) {
    return <FullScreenLoader />;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
