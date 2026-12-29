"use client";

import { ErrorState } from "@/components/error-state";
import { Button } from "@/components/ui/button";

import "./globals.css";

export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-svh bg-background text-foreground">
        <ErrorState
          action={
            <Button
              type="button"
              className="min-h-11 px-4"
              onClick={() => retry()}
            >
              Coba lagi
            </Button>
          }
        />
      </body>
    </html>
  );
}
