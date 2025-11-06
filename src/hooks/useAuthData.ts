// src/hooks/useAuthData.ts
import { useCallback, useMemo, useState, useEffect } from "react";
import { externalAuthClient } from "@/lib/auth/auth-client";

export type SessionType = typeof externalAuthClient.$Infer.Session;

type AccountsResp = Awaited<ReturnType<typeof externalAuthClient.listAccounts>>;
type SessionsResp = Awaited<ReturnType<typeof externalAuthClient.listSessions>>;
type PasskeysResp = Awaited<
  ReturnType<NonNullable<(typeof externalAuthClient)["passkey"]>["list"]>
>;

type Account = AccountsResp extends { data: infer T } ? T : any[];
type SessionList = SessionsResp extends { data: infer T } ? T : any[];
type PasskeyList = PasskeysResp extends { data: infer T } ? T : any[];

// --- helpers ---
function asArray<T = any>(v: unknown): T[] {
  if (Array.isArray(v)) return v as T[];
  const data = (v as any)?.data;
  if (Array.isArray(data)) return data as T[];
  return [];
}

function is404(v: unknown) {
  const err = (v as any)?.error;
  return err && (err.status === 404 || err.statusCode === 404);
}

export function useAuthData() {
  const { data: session, isPending, error } = externalAuthClient.useSession();

  const [accounts, setAccounts] = useState<Account>([]);
  const [passkeys, setPasskeys] = useState<PasskeyList>([]);
  const [sessions, setSessions] = useState<SessionList>([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [listsError, setListsError] = useState<Error | null>(null);

  const authed = Boolean(session?.user?.id);
  const hasPasskeyAPI = Boolean(externalAuthClient.passkey?.listUserPasskeys());

  const refetch = useCallback(async () => {
    if (!authed) {
      setAccounts([]);
      setPasskeys([]);
      setSessions([]);
      return;
    }

    setListsLoading(true);
    setListsError(null);

    // Build the calls; passkeys call is optional
    const calls: Promise<any>[] = [
      externalAuthClient.listAccounts(),
      hasPasskeyAPI
        ? externalAuthClient.passkey!.listUserPasskeys()
        : Promise.resolve({ data: [] }),
      externalAuthClient.listSessions(),
    ];

    try {
      const [accRes, pkRes, sessRes] = await Promise.allSettled(calls);

      // accounts
      if (accRes.status === "fulfilled") {
        setAccounts(asArray(accRes.value));
      } else {
        // keep previous, but surface error
        console.error("[useAuthData] accounts failed:", accRes.reason);
        setListsError(accRes.reason as Error);
      }

      // passkeys — gracefully handle 404 (plugin not mounted) as []
      if (pkRes.status === "fulfilled") {
        const val = pkRes.value;
        setPasskeys(is404(val) ? [] : asArray(val));
      } else {
        const reason = pkRes.reason as any;
        if (is404(reason)) setPasskeys([]);
        else {
          console.error("[useAuthData] passkeys failed:", reason);
          setListsError(reason as Error);
        }
      }

      // sessions
      if (sessRes.status === "fulfilled") {
        setSessions(asArray(sessRes.value));
      } else {
        console.error("[useAuthData] sessions failed:", sessRes.reason);
        setListsError(sessRes.reason as Error);
      }
    } finally {
      setListsLoading(false);
    }
  }, [authed, hasPasskeyAPI]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const loading = useMemo(
    () => isPending || listsLoading,
    [isPending, listsLoading]
  );

  return {
    session: (session ?? null) as SessionType | null,
    loading,
    error,
    accounts,
    passkeys, // always an array
    sessions,
    listsError,
    refetch,
    // you can use this to conditionally show the Passkeys section
    passkeysSupported: hasPasskeyAPI,
  };
}
