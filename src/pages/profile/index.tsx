import { Link, useNavigate } from "react-router-dom";
import { useAuthData } from "@/hooks/useAuthData";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowLeft,
  Key,
  LinkIcon,
  Loader2Icon,
  Shield,
  User,
} from "lucide-react";
import { ProfileUpdateForm } from "./_components/profile-update-form";
import { ChangePasswordForm } from "./_components/change-password-form";
import { SetPasswordButton } from "./_components/set-password-button";
import { TwoFactorAuth } from "./_components/two-factor-auth";
import { SessionManagement } from "./_components/session-management";
import { AccountLinking } from "./_components/account-linking";
import { useEffect, useMemo, useState } from "react";
import { PasskeyManagement } from "./_components/passkey-management";

// ----- Types for this page -----
const pageTabs = [
  "profile",
  "security",
  "sessions",
  "accounts",
  "danger",
] as const;
type TabKey = (typeof pageTabs)[number];

type LinkedAccount = {
  id: string;
  providerId: string;
  accountId: string;
  createdAt: string | Date;
};

type ListedSession = {
  id: string;
  createdAt: string | Date;
  lastActiveAt?: string | Date;
  token: string;
  device?: string | null;
  userAgent?: string | null;
  current?: boolean;
};

export default function ProfilePage() {
  const navigate = useNavigate();

  // 👇 Pull everything, including passkeys, from your existing hook
  const { loading, session, accounts, sessions, passkeys, refetch } =
    useAuthData();

  // ---- Initialize selected tab from URL exactly once, then clean the URL
  const [selectedTab, setSelectedTab] = useState<TabKey>(() => {
    if (typeof window === "undefined") return "profile";
    const allowed = new Set(pageTabs);
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get("tab");
    if (t && allowed.has(t as TabKey)) {
      const url = new URL(window.location.href);
      url.searchParams.delete("tab");
      window.history.replaceState({}, "", url); // no new history entry
      return t as TabKey;
    }
    return "profile";
  });

  // ---- Redirect to login only after auth state is known
  useEffect(() => {
    if (!loading && !session) {
      navigate("/auth/login", { replace: true });
    }
  }, [loading, session, navigate]);

  const nonCredentialAccounts = useMemo(
    () =>
      (accounts as LinkedAccount[]).filter(
        (a) => a.providerId !== "credential"
      ),
    [accounts]
  );
  const hasPasswordAccount = useMemo(
    () =>
      (accounts as LinkedAccount[]).some((a) => a.providerId === "credential"),
    [accounts]
  );

  if (loading) {
    return (
      <div className="w-full flex justify-center py-16">
        <Loader2Icon className="size-10 animate-spin" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="max-w-4xl mx-auto my-6 px-4">
      <div className="mb-8">
        <Link to="/" className="inline-flex items-center mb-6">
          <ArrowLeft className="size-4 mr-2" />
          Back to Home
        </Link>
        <div className="flex items-center space-x-4">
          <div className="size-16 bg-muted rounded-full flex items-center justify-center overflow-hidden">
            {session.user.image ? (
              <img
                width={64}
                height={64}
                src={session.user.image}
                alt="User Avatar"
                className="object-cover"
              />
            ) : (
              <User className="size-8 text-muted-foreground" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex gap-1 justify-between items-start">
              <h1 className="text-3xl font-bold">
                {session.user.name || "User Profile"}
              </h1>
              {session.user.role && <Badge>{session.user.role}</Badge>}
            </div>
            <p className="text-muted-foreground">{session.user.email}</p>
          </div>
        </div>
      </div>

      <Tabs
        className="space-y-2"
        value={selectedTab}
        onValueChange={(t) => setSelectedTab(t as TabKey)}
      >
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">
            <User />
            <span className="max-sm:hidden">Profile</span>
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield />
            <span className="max-sm:hidden">Security</span>
          </TabsTrigger>
          <TabsTrigger value="sessions">
            <Key />
            <span className="max-sm:hidden">Sessions</span>
          </TabsTrigger>
          <TabsTrigger value="accounts">
            <LinkIcon />
            <span className="max-sm:hidden">Accounts</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card>
            <CardContent>
              <ProfileUpdateForm
                user={{
                  email: session.user.email,
                  name: session.user.name ?? "",
                }}
                onDone={refetch}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <div className="space-y-6">
            {hasPasswordAccount ? (
              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>
                    Update your password for improved security.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChangePasswordForm onDone={refetch} />
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Set Password</CardTitle>
                  <CardDescription>
                    We will send you a password reset email to set up a
                    password.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <SetPasswordButton email={session.user.email} />
                </CardContent>
              </Card>
            )}

            {hasPasswordAccount && (
              <Card>
                <CardHeader className="flex items-center justify-between gap-2">
                  <CardTitle>Two-Factor Authentication</CardTitle>
                  <Badge
                    variant={
                      session.user.twoFactorEnabled ? "default" : "secondary"
                    }
                  >
                    {session.user.twoFactorEnabled ? "Enabled" : "Disabled"}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <TwoFactorAuth isEnabled={!!session.user.twoFactorEnabled} />
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Passkeys</CardTitle>
              </CardHeader>
              <CardContent>
                {/* 👇 Use passkeys from the hook; allow child to trigger refetch */}
                <PasskeyManagement
                  passkeys={passkeys as any[]}
                  onDone={refetch}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sessions">
          <Card>
            <CardContent>
              <SessionManagement
                sessions={sessions as ListedSession[]}
                currentSessionToken={session.session.token}
                onChanged={refetch}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accounts">
          <Card>
            <CardContent>
              <AccountLinking
                currentAccounts={nonCredentialAccounts as LinkedAccount[]}
                onChanged={refetch}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
