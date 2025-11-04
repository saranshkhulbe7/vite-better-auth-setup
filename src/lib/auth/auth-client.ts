import { createAuthClient } from "better-auth/react";
import {
  passkeyClient,
  twoFactorClient,
  adminClient,
  organizationClient,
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
    adminClient({
      ac,
      roles: { admin, user },
    }),
    organizationClient(),
  ],
});

// Convenience helpers (optional)
export const ext = {
  signUpEmail: (data: {
    name: string;
    email: string;
    password: string;
    favoriteNumber: number;
    callbackURL?: string;
  }) =>
    externalAuthClient.signUp.email(
      { ...data, callbackURL: data.callbackURL ?? window.location.origin },
      { onError: (e) => console.error("[EXT signUp]", e) }
    ),

  signInEmail: (data: { email: string; password: string }) =>
    externalAuthClient.signIn.email(data, {
      onError: (e) => console.error("[EXT signIn]", e),
    }),

  getSession: () => externalAuthClient.getSession(),
  signOut: () => externalAuthClient.signOut(),
};
