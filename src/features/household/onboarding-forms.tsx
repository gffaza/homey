"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createHouseholdAction,
  joinHouseholdAction,
  type HouseholdActionState,
} from "@/features/household/actions";

const initialState: HouseholdActionState = { error: null, inviteCode: null };

export function CreateHouseholdForm() {
  const [state, action, pending] = useActionState(
    createHouseholdAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Nama rumah tangga</Label>
        <Input
          id="name"
          name="name"
          required
          maxLength={80}
          placeholder="Contoh: Rumah Kita"
          className="h-11"
        />
      </div>
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button type="submit" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Membuat..." : "Buat rumah tangga"}
      </Button>
    </form>
  );
}

export function JoinHouseholdForm() {
  const [state, action, pending] = useActionState(
    joinHouseholdAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="code">Kode undangan</Label>
        <Input
          id="code"
          name="code"
          required
          autoCapitalize="characters"
          placeholder="Contoh: AB12CD34"
          className="h-11 uppercase"
        />
      </div>
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      <Button
        type="submit"
        variant="outline"
        className="min-h-11 w-full"
        disabled={pending}
      >
        {pending ? "Bergabung..." : "Gabung dengan kode"}
      </Button>
    </form>
  );
}
