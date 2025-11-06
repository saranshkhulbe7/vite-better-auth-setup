import { createAuthClient } from "better-auth/react";
import {
  passkeyClient,
  twoFactorClient,
  adminClient,
  organizationClient,
  siweClient,
} from "better-auth/client/plugins";
import { ac, admin, user } from "@/components/auth/permissions";

// Prefer env; fallback to local dev default
const BASE =
  import.meta.env.VITE_AUTH_EXT_BASE ?? "http://localhost:4000/api/auth-ext";

export const externalAuthClient = createAuthClient({
  baseURL: BASE,
  // ensure cookies flow
  fetchOptions: { credentials: "include" },
  plugins: [
    passkeyClient(),
    twoFactorClient({
      onTwoFactorRedirect: () => {
        window.location.href = "/auth/2fa";
      },
    }),
    siweClient(),
    adminClient({
      ac,
      roles: { admin, user },
    }),
    organizationClient(),
  ],
});
