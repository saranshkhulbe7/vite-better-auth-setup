import { useCallback, useMemo, useState, useEffect } from "react";
import { externalAuthClient } from "@/lib/auth/auth-client";

export type SessionType = typeof externalAuthClient.$Infer.Session;

type Account = Awaited<
  ReturnType<typeof externalAuthClient.listAccounts>
> extends {
  data: infer T;
}
  ? T
  : any[];

type SessionList = Awaited<
  ReturnType<typeof externalAuthClient.listSessions>
> extends { data: infer T }
  ? T
  : any[];

type PasskeyList = Awaited<
  ReturnType<NonNullable<(typeof externalAuthClient)["passkey"]>["list"]>
> extends { data: infer T }
  ? T
  : any[];
export function useAuthData() {
  const { data: session, isPending, error } = externalAuthClient.useSession();
  const [accounts, setAccounts] = useState<Account>([]);
  const [passkeys, setPasskeys] = useState<PasskeyList>([]);
  const [sessions, setSessions] = useState<SessionList>([]);
  const [listsLoading, setListsLoading] = useState(false);
  const [listsError, setListsError] = useState<Error | null>(null);
  const authed = Boolean(session?.user?.id);
  const refetch = useCallback(async () => {
    if (!authed) {
      setAccounts([]);
      setPasskeys([]);
      setSessions([]);
      return;
    }

    setListsLoading(true);
    setListsError(null);
    try {
      const [accts, pks, sess] = await Promise.all([
        externalAuthClient.listAccounts(),
        externalAuthClient.passkey?.list
          ? externalAuthClient.passkey.list()
          : Promise.resolve({ data: [] as any[] }),
        externalAuthClient.listSessions(),
      ]);

      setAccounts((accts as any)?.data ?? (accts as any) ?? []);
      setPasskeys((pks as any)?.data ?? (pks as any) ?? []);
      setSessions((sess as any)?.data ?? (sess as any) ?? []);
    } catch (e) {
      setListsError(e as Error);
    } finally {
      setListsLoading(false);
    }
  }, [authed]);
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
    passkeys,
    sessions,
    listsError,
    refetch,
  };
}
