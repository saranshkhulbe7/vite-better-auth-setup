import { Suspense, useMemo } from "react";
import { useRoutes } from "react-router-dom";
import routes from "~react-pages";
import PrivateRoute from "./layouts/private-route";
import { DefaultLayout } from "./layouts/default-layout";
import { Toaster } from "sonner";

export function App() {
  const publicPaths = useMemo(
    () => ["/auth/login", "/auth/reset-password", "/better-auth-error"],
    []
  );
  const isPublic = publicPaths.includes(location.pathname);
  const appRoutes = useRoutes(routes);

  return (
    <Suspense fallback={<></>}>
      <Toaster richColors closeButton />
      {isPublic ? (
        appRoutes
      ) : (
        <PrivateRoute>
          <DefaultLayout>{appRoutes}</DefaultLayout>
        </PrivateRoute>
      )}
    </Suspense>
  );
}
