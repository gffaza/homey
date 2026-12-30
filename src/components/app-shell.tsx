import type { ReactNode } from "react";

import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";

export function AppShell({
  children,
  householdName,
}: {
  children: ReactNode;
  householdName?: string;
}) {
  return (
    <div className="min-h-svh bg-muted">
      <div className="relative mx-auto flex min-h-svh w-full max-w-[480px] flex-col bg-background">
        <AppHeader householdName={householdName} />
        <main className="flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
