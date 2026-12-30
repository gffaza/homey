import { ThemeToggle } from "@/components/theme-toggle";

export function AppHeader({ householdName }: { householdName?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="flex min-h-14 items-center justify-between gap-3 px-4 py-1.5">
        <div className="min-w-0">
          <p className="text-base font-semibold tracking-tight">Homey</p>
          {householdName ? (
            <p className="truncate text-xs text-muted-foreground">
              {householdName}
            </p>
          ) : null}
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
