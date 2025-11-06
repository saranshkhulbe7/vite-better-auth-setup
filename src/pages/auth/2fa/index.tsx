import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { TotpForm } from "./_components/totp-form";
import { BackupCodeTab } from "./_components/backup-code-tab";

export default function TwoFactorPage() {
  const navigate = useNavigate();
  const { data: session, isPending } = externalAuthClient.useSession();

  useEffect(() => {
    if (!isPending && session) {
      navigate("/", { replace: true });
    }
  }, [isPending, session, navigate]);

  return (
    <div className="my-6 px-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">
            Two-Factor Authentication
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="totp">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="totp">Authenticator</TabsTrigger>
              <TabsTrigger value="backup">Backup Code</TabsTrigger>
            </TabsList>

            <TabsContent value="totp">
              <TotpForm onSuccess={() => navigate("/", { replace: true })} />
            </TabsContent>

            <TabsContent value="backup">
              <BackupCodeTab
                onSuccess={() => navigate("/", { replace: true })}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
