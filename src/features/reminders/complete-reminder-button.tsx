"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  completeReminderAction,
  type ReminderActionState,
} from "@/features/reminders/actions";

const initialState: ReminderActionState = { error: null, ok: false };

export function CompleteReminderButton({ reminderId }: { reminderId: string }) {
  const [state, action, pending] = useActionState(
    completeReminderAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={reminderId} />
      <Button type="submit" variant="outline" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Menyimpan..." : "Tandai selesai"}
      </Button>
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
