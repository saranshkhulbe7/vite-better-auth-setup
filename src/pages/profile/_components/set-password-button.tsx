import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { CLIENT_APP_BASE_URL } from "@/constants";
import { externalAuthClient } from "@/lib/auth/auth-client";

export function SetPasswordButton({ email }: { email: string }) {
  return (
    <BetterAuthActionButton
      variant="outline"
      successMessage="Password reset email sent"
      action={() => {
        return externalAuthClient.requestPasswordReset({
          email,
          redirectTo: `${CLIENT_APP_BASE_URL}/auth/reset-password`,
        });
      }}
    >
      Send Password Reset Email
    </BetterAuthActionButton>
  );
}
