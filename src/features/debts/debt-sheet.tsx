"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AmountKeypad } from "@/features/transactions/amount-keypad";
import {
  saveDebtAction,
  setDebtActiveAction,
  type DebtActionState,
} from "@/features/debts/actions";
import type { DebtDraft } from "@/features/debts/types";
import { DEBT_TENORS, debtTenorLabel } from "@/lib/wealth";
import { cn } from "@/lib/utils";

const initialState: DebtActionState = { error: null, ok: false };

export function DebtSheet({
  open,
  draft,
  onOpenChange,
}: {
  open: boolean;
  draft: DebtDraft;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(draft.id);
  const [name, setName] = useState(draft.name);
  const [remainingDigits, setRemainingDigits] = useState(
    draft.remainingAmount > 0 ? String(draft.remainingAmount) : "",
  );
  const [installmentDigits, setInstallmentDigits] = useState(
    draft.monthlyInstallment && draft.monthlyInstallment > 0
      ? String(draft.monthlyInstallment)
      : "",
  );
  const [amountField, setAmountField] = useState<"remaining" | "installment">(
    "remaining",
  );
  const [tenor, setTenor] = useState(draft.tenor);
  const [saveState, saveAction, savePending] = useActionState(
    async (prev: DebtActionState, formData: FormData) => {
      const result = await saveDebtAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const [activeState, activeAction, activePending] = useActionState(
    async (prev: DebtActionState, formData: FormData) => {
      const result = await setDebtActiveAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const remainingAmount = remainingDigits ? Number(remainingDigits) : 0;
  const monthlyInstallment = installmentDigits
    ? String(Number(installmentDigits))
    : "";

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-h-[92dvh] max-w-[480px]">
        <DrawerHeader className="text-left">
          <DrawerTitle>{isEdit ? "Ubah utang" : "Tambah utang"}</DrawerTitle>
          <DrawerDescription>
            Catat sisa utang, misalnya SPaylater. Cicilan bulan ini tetap dicatat
            sebagai transaksi kategori Cicilan.
          </DrawerDescription>
        </DrawerHeader>
        <form action={saveAction} className="flex min-h-0 flex-1 flex-col">
          {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
          <input
            type="hidden"
            name="remainingAmount"
            value={String(remainingAmount)}
          />
          <input
            type="hidden"
            name="monthlyInstallment"
            value={monthlyInstallment}
          />
          <input type="hidden" name="tenor" value={tenor} />
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="debt-name">Nama</Label>
              <Input
                id="debt-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11"
                required
                maxLength={80}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEBT_TENORS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={cn(
                    "min-h-11 rounded-xl border text-sm font-medium",
                    tenor === option && "border-foreground",
                  )}
                  onClick={() => setTenor(option)}
                >
                  Utang {debtTenorLabel(option).toLowerCase()}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`min-h-11 rounded-xl border text-sm font-medium ${
                  amountField === "remaining" ? "border-foreground" : ""
                }`}
                onClick={() => setAmountField("remaining")}
              >
                Sisa utang
              </button>
              <button
                type="button"
                className={`min-h-11 rounded-xl border text-sm font-medium ${
                  amountField === "installment" ? "border-foreground" : ""
                }`}
                onClick={() => setAmountField("installment")}
              >
                Cicilan / bulan
              </button>
            </div>
            <AmountKeypad
              digits={
                amountField === "remaining" ? remainingDigits : installmentDigits
              }
              onChange={
                amountField === "remaining"
                  ? setRemainingDigits
                  : setInstallmentDigits
              }
            />
            <p className="text-sm text-muted-foreground">
              Cicilan bulanan boleh dikosongkan jika jumlahnya berubah-ubah.
            </p>
            {saveState.error ?? activeState.error ? (
              <p className="text-sm text-destructive" role="alert">
                {saveState.error ?? activeState.error}
              </p>
            ) : null}
          </div>
          <DrawerFooter className="border-t pt-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
            <Button
              type="submit"
              className="min-h-11 w-full"
              disabled={savePending || !name.trim()}
            >
              {savePending ? "Menyimpan..." : "Simpan"}
            </Button>
            {isEdit ? (
              <form action={activeAction}>
                <input type="hidden" name="id" value={draft.id ?? ""} />
                <input
                  type="hidden"
                  name="active"
                  value={draft.isActive ? "false" : "true"}
                />
                <Button
                  type="submit"
                  variant="outline"
                  className="min-h-11 w-full"
                  disabled={activePending}
                >
                  {activePending
                    ? "Menyimpan..."
                    : draft.isActive
                      ? "Nonaktifkan"
                      : "Aktifkan lagi"}
                </Button>
              </form>
            ) : null}
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
