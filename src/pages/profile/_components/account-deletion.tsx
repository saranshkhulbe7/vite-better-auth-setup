import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { externalAuthClient } from "@/lib/auth/auth-client";

export function AccountDeletion() {
  return (
    <BetterAuthActionButton
      requireAreYouSure
      variant="destructive"
      className="w-full"
      successMessage="Account deletion initiated. Please check your email to confirm."
      action={() => externalAuthClient.deleteUser({ callbackURL: "/" })}
    >
      Delete Account Permanently
    </BetterAuthActionButton>
  );
}
