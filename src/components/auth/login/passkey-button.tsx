// src/components/auth/PasskeyButton.tsx
import { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { useAuthData } from "@/hooks/useAuthData";

type Props = {
  /** Try passkey autofill on mount (silent mediation if available). */
  autoAttempt?: boolean;
};

export function PasskeyButton({ autoAttempt = true }: Props) {
  const navigate = useNavigate();
  const { refetch } = useAuthData();

  const onSuccess = useCallback(() => {
    // refresh local state + navigate home
    refetch();
    navigate("/", { replace: true });
  }, [refetch, navigate]);

  // Attempt passkey autofill on mount (won't show UI if none available)
  useEffect(() => {
    if (!autoAttempt) return;
    let cancelled = false;

    externalAuthClient.signIn.passkey(
      { autoFill: true },
      {
        onSuccess() {
          if (!cancelled) onSuccess();
        },
        // Optional: handle errors if you want to surface them
        // onError(err) { console.error("passkey autofill failed", err); }
      }
    );

    return () => {
      cancelled = true;
    };
  }, [autoAttempt, onSuccess]);

  return (
    <BetterAuthActionButton
      variant="outline"
      className="w-full"
      action={() =>
        externalAuthClient.signIn.passkey(undefined, {
          onSuccess,
          // onError(err) { ...show toast if you want... }
        })
      }
    >
      Use Passkey
    </BetterAuthActionButton>
  );
}
