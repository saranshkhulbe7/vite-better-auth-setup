import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { externalAuthClient } from "@/lib/auth/auth-client";

export function SetPasswordButton({ email }: { email: string }) {
  return (
    <BetterAuthActionButton
      variant="outline"
      successMessage="Password reset email sent"
      action={() => {
        return externalAuthClient.requestPasswordReset({
          email,
          redirectTo: "http://localhost:5173/auth/reset-password",
        });
      }}
    >
      Send Password Reset Email
    </BetterAuthActionButton>
  );
}
