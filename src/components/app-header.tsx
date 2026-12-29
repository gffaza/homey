import { ThemeToggle } from "@/components/theme-toggle";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="flex h-14 items-center justify-between px-4">
        <p className="text-base font-semibold tracking-tight">Homey</p>
        <ThemeToggle />
      </div>
    </header>
  );
}
