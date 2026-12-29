"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { payBillAction, type BillActionState } from "@/features/bills/actions";

const initialState: BillActionState = { error: null, ok: false };

export function PayBillButton({
  billId,
  expectedDueDate,
}: {
  billId: string;
  expectedDueDate: string;
}) {
  const [state, action, pending] = useActionState(payBillAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-2">
      <input type="hidden" name="id" value={billId} />
      <input type="hidden" name="expectedDueDate" value={expectedDueDate} />
      <Button type="submit" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Menyimpan..." : "Sudah dibayar"}
      </Button>
      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
