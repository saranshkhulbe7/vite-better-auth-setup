import { endpoints } from "@/api/endpoints";
import { BetterAuthActionButton } from "@/components/auth/better-auth-action-button";
import { Button } from "@/components/ui/button";
import { useApiQuery } from "@/hooks/useApiQuery";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { useNavigate } from "react-router-dom";

const IndexPage = () => {
  const navigate = useNavigate();
  const { data } = useApiQuery(endpoints.me);
  console.log("me data", data);
  return (
    <div className="flex gap-5 items-center">
      <Button
        onClick={() => {
          navigate("/profile");
        }}
      >
        Profile
      </Button>
      <BetterAuthActionButton
        size="lg"
        variant="destructive"
        action={() => externalAuthClient.signOut()}
      >
        Sign Out
      </BetterAuthActionButton>
    </div>
  );
};

export default IndexPage;
