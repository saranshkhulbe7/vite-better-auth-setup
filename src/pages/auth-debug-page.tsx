// src/pages/auth-debug-page.tsx

import { useAuthData } from "@/hooks/useAuthData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNavigate } from "react-router-dom";

export default function AuthDebugPage() {
  const {
    loading,
    error,
    session,
    accounts = [],
    passkeys = [],
    sessions = [],
    refetch,
  } = useAuthData();

  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-3 text-2xl font-bold tracking-tight">
        Auth Debug (External)
      </h1>

      <div className="mb-4 flex gap-2">
        <Button onClick={() => navigate("/")} variant="outline">
          Home
        </Button>
        <Button onClick={() => refetch()} disabled={loading} variant="outline">
          {loading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {error ? (
        <Alert variant="destructive" className="mb-4">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap">
            {String(error)}
          </AlertDescription>
        </Alert>
      ) : null}

      <DataCard title="Session">
        <JsonBlock value={session} />
      </DataCard>

      <DataCard title={`Accounts (${accounts.length})`}>
        <JsonBlock value={accounts} />
      </DataCard>

      <DataCard title={`Passkeys (${passkeys.length})`}>
        <JsonBlock value={passkeys} />
      </DataCard>

      <DataCard title={`Sessions (${sessions.length})`}>
        <JsonBlock value={sessions} />
      </DataCard>
    </div>
  );
}

function DataCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="mb-4">
      <CardHeader className="py-3">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function JsonBlock({ value }: { value: unknown }) {
  return (
    <ScrollArea className="max-h-[420px] rounded-md border">
      <pre className="m-0 w-full overflow-auto rounded-md bg-zinc-950 p-3 text-xs leading-relaxed text-zinc-100 dark:bg-zinc-900 dark:text-zinc-100">
        {JSON.stringify(value, null, 2)}
      </pre>
    </ScrollArea>
  );
}
