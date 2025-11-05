import { ModeToggle } from "@/components/mode-toggle";

// responsibility: To provide a default layout for the app
export const DefaultLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <div className="border rounded p-4 flex items-center gap-2">
        <ModeToggle />
      </div>
      {children}
    </div>
  );
};
