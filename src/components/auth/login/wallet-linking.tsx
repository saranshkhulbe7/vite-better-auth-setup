import { useEffect, useState } from "react";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";

type Wallet = {
  id: string;
  address: string;
  chainId: number;
  isPrimary?: boolean;
  createdAt: string | Date;
};

function getProvider(): any {
  const eth = (window as any).ethereum;
  if (!eth) throw new Error("No Ethereum provider found. Install MetaMask.");
  return eth;
}

function buildSiweMessage(params: {
  address: string;
  chainId: number;
  nonce: string;
}) {
  const domain = window.location.host;
  const uri = window.location.origin;
  const issuedAt = new Date().toISOString();
  const { address, chainId, nonce } = params;
  return `${domain} wants you to sign in with your Ethereum account:
${address}

Link wallet to App – External

URI: ${uri}
Version: 1
Chain ID: ${chainId}
Nonce: ${nonce}
Issued At: ${issuedAt}`;
}

export function WalletLinking({ onChanged }: { onChanged?: () => void }) {
  const [loading, setLoading] = useState(true);
  const [wallets, setWallets] = useState<Wallet[]>([]);

  const listFn =
    (externalAuthClient as any).siwe?.listWallets ??
    (externalAuthClient as any).siwe?.list ??
    null;

  const unlinkFn =
    (externalAuthClient as any).siwe?.unlink ??
    (externalAuthClient as any).siwe?.removeWallet ??
    null;

  async function refetch() {
    if (!listFn) {
      setWallets([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await listFn();
      const data = (res?.data ?? res) as Wallet[] | undefined;
      setWallets(Array.isArray(data) ? data : []);
    } catch {
      setWallets([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function linkNewWallet() {
    try {
      const eth = getProvider();
      const [address] = (await eth.request({
        method: "eth_requestAccounts",
      })) as string[];
      const chainIdHex = (await eth.request({
        method: "eth_chainId",
      })) as string;
      const chainId = parseInt(chainIdHex, 16);

      // Get nonce
      const nonceRes = await externalAuthClient.siwe.nonce({
        walletAddress: address,
        chainId,
      });
      if ((nonceRes as any)?.error)
        throw new Error(
          (nonceRes as any).error?.message ?? "Failed to get nonce"
        );
      const nonce =
        (nonceRes as any).data?.nonce ?? (nonceRes as any).nonce ?? "";

      // Build message
      const message = buildSiweMessage({ address, chainId, nonce });

      // Sign
      const signature = await eth.request({
        method: "personal_sign",
        params: [message, address],
      });

      // Verify → when already logged in, this LINKS wallet to the current user
      const verifyRes = await externalAuthClient.siwe.verify({
        message,
        signature,
        walletAddress: address,
        chainId,
      });
      if ((verifyRes as any)?.error)
        throw new Error(
          (verifyRes as any).error?.message ?? "Failed to link wallet"
        );

      toast.success("Wallet linked");
      await refetch();
      onChanged?.();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to link wallet");
      throw e;
    }
  }

  async function unlinkWallet(w: Wallet) {
    try {
      if (!unlinkFn)
        throw new Error("Unlink is not supported by this client build");
      const res = await unlinkFn({ address: w.address, chainId: w.chainId });
      if ((res as any)?.error)
        throw new Error((res as any).error?.message ?? "Failed to unlink");
      toast.success("Wallet unlinked");
      await refetch();
      onChanged?.();
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to unlink wallet");
      throw e;
    }
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-2">
        <div>
          <CardTitle>Wallets</CardTitle>
          <CardDescription>
            Link your Ethereum wallet to sign in or verify.
          </CardDescription>
        </div>
        <BetterAuthActionButton
          variant="outline"
          size="sm"
          action={linkNewWallet}
        >
          <Plus />
          Link Wallet
        </BetterAuthActionButton>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : wallets.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No wallets linked yet.
          </p>
        ) : (
          <div className="space-y-3">
            {wallets.map((w) => (
              <Card key={`${w.address}-${w.chainId}`}>
                <CardHeader className="flex items-center justify-between gap-2">
                  <div className="space-y-1">
                    <CardTitle className="text-base font-medium">
                      {w.address.slice(0, 6)}…{w.address.slice(-4)}
                    </CardTitle>
                    <CardDescription>
                      Chain: {w.chainId} • Linked{" "}
                      {new Date(w.createdAt).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <BetterAuthActionButton
                    requireAreYouSure
                    variant="destructive"
                    size="icon"
                    action={() => unlinkWallet(w)}
                    aria-label="Unlink"
                  >
                    <Trash2 />
                  </BetterAuthActionButton>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
