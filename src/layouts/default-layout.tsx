import { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";
import { ModeToggle } from "@/components/mode-toggle";

const CodeText = (props: ComponentProps<"span">) => {
  return (
    <span
      {...props}
      className={cn(
        props.className,
        "bg-muted text-muted-foreground rounded font-mono text-sm p-1"
      )}
    />
  );
};
// responsibility: To provide a default layout for the app
export const DefaultLayout = ({ children }: { children: React.ReactNode }) => {
  const { theme } = useTheme();
  return (
    <div>
      <div className="border rounded p-4 flex items-center gap-2">
        <ModeToggle />
        <span className="mr-4 align-middle">
          Current Theme: <CodeText>{theme}</CodeText>
        </span>
      </div>
      {children}
    </div>
  );
};
