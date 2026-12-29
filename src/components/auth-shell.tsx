import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/theme-toggle";

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-svh bg-muted">
      <div className="relative mx-auto flex min-h-svh w-full max-w-[480px] flex-col bg-background px-4 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
        <div className="flex h-14 items-center justify-between">
          <p className="text-base font-semibold tracking-tight">Homey</p>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 flex-col justify-center py-8">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
