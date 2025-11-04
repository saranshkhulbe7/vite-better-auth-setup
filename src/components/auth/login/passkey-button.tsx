"use client";

import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function PasskeyButton() {
  const router = useRouter();
  const { refetch } = externalAuthClient.useSession();

  useEffect(() => {
    externalAuthClient.signIn.passkey(
      { autoFill: true },
      {
        onSuccess() {
          refetch();
          router.push("/");
        },
      }
    );
  }, [router, refetch]);

  return (
    <BetterAuthActionButton
      variant="outline"
      className="w-full"
      action={() =>
        externalAuthClient.signIn.passkey(undefined, {
          onSuccess() {
            refetch();
            router.push("/");
          },
        })
      }
    >
      Use Passkey
    </BetterAuthActionButton>
  );
}
