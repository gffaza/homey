"use client";

import { ErrorState } from "@/components/error-state";
import { Button } from "@/components/ui/button";

export default function Error({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <ErrorState
      action={
        <Button type="button" className="min-h-11 px-4" onClick={() => retry()}>
          Coba lagi
        </Button>
      }
    />
  );
}
