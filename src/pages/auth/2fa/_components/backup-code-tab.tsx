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

const backupCodeSchema = z.object({
  code: z.string().min(1),
});
type BackupCodeForm = z.infer<typeof backupCodeSchema>;

export function BackupCodeTab({ onSuccess }: { onSuccess: () => void }) {
  const form = useForm<BackupCodeForm>({
    resolver: zodResolver(backupCodeSchema),
    defaultValues: { code: "" },
  });
  const { isSubmitting } = form.formState;

  async function handleSubmit(data: BackupCodeForm) {
    await externalAuthClient.twoFactor.verifyBackupCode(data, {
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
              <FormLabel>Backup Code</FormLabel>
              <FormControl>
                <Input {...field} />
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
