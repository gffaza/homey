"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import {
  createInviteAction,
  type HouseholdActionState,
} from "@/features/household/actions";

const initialState: HouseholdActionState = { error: null, inviteCode: null };

export function InviteForm() {
  const [state, action, pending] = useActionState(
    createInviteAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-3">
      <Button type="submit" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Membuat kode..." : "Buat kode undangan"}
      </Button>
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.inviteCode ? (
        <p className="rounded-lg bg-muted px-3 py-3 text-center text-lg font-semibold tracking-[0.2em]">
          {state.inviteCode}
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">
        Kode berlaku 7 hari dan hanya bisa dipakai sekali.
      </p>
    </form>
  );
}
