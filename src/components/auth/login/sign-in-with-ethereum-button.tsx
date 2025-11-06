import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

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

  // Minimal, RFC 4361-compatible string
  return `${domain} wants you to sign in with your Ethereum account:
${address}

Sign in to App – External

URI: ${uri}
Version: 1
Chain ID: ${chainId}
Nonce: ${nonce}
Issued At: ${issuedAt}`;
}

export function SignInWithEthereumButton({
  label = "Sign in with Ethereum",
  onSuccessNavigateTo = "/",
}: {
  label?: string;
  onSuccessNavigateTo?: string;
}) {
  const navigate = useNavigate();

  async function handleSiwe() {
    try {
      const eth = getProvider();

      // 1) Request account + chain
      const [address] = (await eth.request({
        method: "eth_requestAccounts",
      })) as string[];
      const chainIdHex = (await eth.request({
        method: "eth_chainId",
      })) as string;
      const chainId = parseInt(chainIdHex, 16);

      // 2) Get a nonce from Better Auth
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

      // 3) Build the ERC-4361 message
      const message = buildSiweMessage({ address, chainId, nonce });

      // 4) Ask wallet to sign
      const signature = await eth.request({
        method: "personal_sign",
        params: [message, address], // EIP-191 personal_sign
      });

      // 5) Verify with Better Auth (creates session or links to current user)
      const verifyRes = await externalAuthClient.siwe.verify({
        message,
        signature,
        walletAddress: address,
        chainId,
        // email: "user@example.com", // if you set anonymous:false on server,
        // you must pass an email here to create the account.
      });

      if ((verifyRes as any)?.error) {
        throw new Error(
          (verifyRes as any).error?.message ?? "SIWE verification failed"
        );
      }

      // 6) Done: you're authenticated (or linked)
      navigate(onSuccessNavigateTo, { replace: true });
    } catch (e: any) {
      toast.error(e?.message ?? "SIWE failed");
      throw e;
    }
  }

  return (
    <BetterAuthActionButton
      variant="outline"
      className="w-full"
      action={handleSiwe}
    >
      {label}
    </BetterAuthActionButton>
  );
}
