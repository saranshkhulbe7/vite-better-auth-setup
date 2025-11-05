// src/layouts/private-route.tsx
import { ReactNode, useEffect, useMemo } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { FullScreenLoader } from "@/components/full-screen-loader";

interface PrivateRouteProps {
  children: ReactNode;
}

/**
 * Guards protected pages.
 * - Shows a blocking loader while session is being fetched
 * - If unauthenticated after load, redirects to /login and preserves the "from" location
 * - Renders children when a valid session exists
 */
export default function PrivateRoute({ children }: PrivateRouteProps) {
  const location = useLocation();
  const {
    data: session,
    isPending,
    error,
    refetch,
  } = externalAuthClient.useSession(); // returns { data, isPending, error, refetch }

  // Optional: when fetch errored (CORS/network), try one quick recheck on mount
  useEffect(() => {
    if (!isPending && error) {
      // soft retry once after a short tick
      const t = setTimeout(() => refetch?.(), 50);
      return () => clearTimeout(t);
    }
  }, [isPending, error, refetch]);

  const isAuthed = useMemo(() => Boolean(session?.user), [session]);

  // Block UI while figuring auth out
  if (isPending) return <FullScreenLoader />;

  // If not authed (or a hard error and still no session), bounce to login
  if (!isAuthed) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // All good
  return <>{children}</>;
}
