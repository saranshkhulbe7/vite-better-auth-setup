import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { useApiQuery } from "@/hooks/useApiQuery";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { useNavigate } from "react-router-dom";

const IndexPage = () => {
  const { data } = useApiQuery("/auth/help");
  const navigate = useNavigate();
  return (
    <p>
      {data ? JSON.stringify(data?.data?.data ?? undefined, null, 2) : "hello"}
      <button
        onClick={() => {
          navigate("/auth/login");
        }}
      >
        login
      </button>

      <BetterAuthActionButton
        size="lg"
        variant="destructive"
        action={() => externalAuthClient.signOut()}
      >
        Sign Out
      </BetterAuthActionButton>
    </p>
  );
};

export default IndexPage;
