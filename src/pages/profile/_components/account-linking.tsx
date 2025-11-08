import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { Card, CardContent } from "@/components/ui/card";
import { CLIENT_APP_BASE_URL } from "@/constants";
import { externalAuthClient } from "@/lib/auth/auth-client";
import {
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
  SUPPORTED_OAUTH_PROVIDERS,
  SupportedOAuthProvider,
} from "@/lib/auth/o-auth-providers";
import { Plus, Shield, Trash2 } from "lucide-react";
import { useMemo } from "react";

type Account = {
  id: string;
  providerId: string;
  accountId: string;
  createdAt: string | Date;
};

export function AccountLinking({
  currentAccounts,
  onChanged,
}: {
  currentAccounts: Account[];
  onChanged?: () => void;
}) {
  const unlinkedAccounts = useMemo(() => {
    return SUPPORTED_OAUTH_PROVIDERS.filter(
      (provider) => !currentAccounts.find((acc) => acc.providerId === provider)
    );
  }, [currentAccounts]);
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-medium">Linked Accounts</h3>

        {currentAccounts.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-secondary-muted">
              No linked accounts found
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {currentAccounts.map((account) => (
              <AccountCard
                key={account.id}
                provider={account.providerId}
                account={account}
                onChanged={onChanged}
              />
            ))}
          </div>
        )}
      </div>

      {unlinkedAccounts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-medium">Link Other Accounts</h3>
          <div className="grid gap-3">
            {unlinkedAccounts.map((provider) => (
              <AccountCard
                key={provider}
                provider={provider}
                onChanged={onChanged}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AccountCard({
  provider,
  account,
  onChanged,
}: {
  provider: string;
  account?: Account;
  onChanged?: () => void;
}) {
  const providerDetails = SUPPORTED_OAUTH_PROVIDER_DETAILS[
    provider as SupportedOAuthProvider
  ] ?? {
    name: provider,
    Icon: Shield,
  };

  function linkAccount() {
    return externalAuthClient.linkSocial(
      {
        provider,
        callbackURL: `${CLIENT_APP_BASE_URL}/profile?tab=accounts`,
      },
      { onSuccess: () => onChanged?.() }
    );
  }

  function unlinkAccount() {
    if (account == null) {
      return Promise.resolve({ error: { message: "Account not found" } });
    }
    return externalAuthClient.unlinkAccount(
      {
        accountId: account.accountId,
        providerId: provider,
      },
      {
        onSuccess: () => {
          onChanged?.();
        },
      }
    );
  }

  return (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {<providerDetails.Icon className="size-5" />}
            <div>
              <p className="font-medium">{providerDetails.name}</p>
              {account == null ? (
                <p className="text-sm text-muted-foreground">
                  Connect your {providerDetails.name} account for easier sign-in
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Linked on {new Date(account.createdAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
          {account == null ? (
            <BetterAuthActionButton
              variant="outline"
              size="sm"
              action={linkAccount}
            >
              <Plus />
              Link
            </BetterAuthActionButton>
          ) : (
            <BetterAuthActionButton
              variant="destructive"
              size="sm"
              action={unlinkAccount}
            >
              <Trash2 />
              Unlink
            </BetterAuthActionButton>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
