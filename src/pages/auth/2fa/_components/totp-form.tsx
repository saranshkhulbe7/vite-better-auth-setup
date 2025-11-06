import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { externalAuthClient } from "@/lib/auth/auth-client";
import { toast } from "sonner";

const totpSchema = z.object({
  code: z.string().length(6),
});
type TotpForm = z.infer<typeof totpSchema>;

export function TotpForm({ onSuccess }: { onSuccess: () => void }) {
  const form = useForm<TotpForm>({
    resolver: zodResolver(totpSchema),
    defaultValues: { code: "" },
  });
  const { isSubmitting } = form.formState;

  async function handleSubmit(data: TotpForm) {
    await externalAuthClient.twoFactor.verifyTotp(data, {
      onError: (err) => {
        toast.error(err.error?.message || "Failed to verify code");
      },
      onSuccess: () => onSuccess(),
    });
  }

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Code</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          <LoadingSwap isLoading={isSubmitting}>Verify</LoadingSwap>
        </Button>
      </form>
    </Form>
  );
}
