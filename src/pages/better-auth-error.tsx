// src/pages/error.tsx
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import _ from "lodash";

export default function BetterAuthError() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const error = searchParams.get("error") || "Unknown error";

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg items-center px-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-base font-semibold">Error</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <Alert variant="destructive" role="alert" aria-live="assertive">
            <AlertDescription className="whitespace-pre-wrap">
              {_.upperFirst(_.startCase(_.toLower(error)).toLowerCase())}
            </AlertDescription>
          </Alert>

          <Button
            onClick={() => navigate("/")}
            className="w-full"
            variant="default"
          >
            Back to application
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
