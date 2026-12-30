"use client";

import { useActionState, useState } from "react";
import { DariLink } from "@/components/dari-link";
import { Button } from "@/components/ui/button";
import { AmountKeypad } from "@/features/transactions/amount-keypad";
import {
  saveEmergencyFundAction,
  type EmergencyActionState,
} from "@/features/emergency/actions";
import type { EmergencyFund } from "@/features/emergency/types";
import {
  DEFAULT_EMERGENCY_TARGET_MONTHS,
  emergencyShortfall,
  emergencyTargetAmount,
  formatMonthsCovered,
  monthlyExpenseBasis,
  monthsCoveredTenths,
} from "@/lib/emergency";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

const initialState: EmergencyActionState = { error: null, ok: false };
const TARGET_OPTIONS = [3, 6, 9, 12] as const;

export function EmergencyBoard({
  fund,
  expense,
  saving,
  monthLabel,
}: {
  fund: EmergencyFund | null;
  expense: number;
  saving: number;
  monthLabel: string;
}) {
  const [digits, setDigits] = useState(
    fund ? String(fund.balance) : "",
  );
  const [editing, setEditing] = useState(!fund);
  const [targetMonths, setTargetMonths] = useState(
    fund?.targetMonths ?? DEFAULT_EMERGENCY_TARGET_MONTHS,
  );
  const [state, action, pending] = useActionState(
    async (prev: EmergencyActionState, formData: FormData) => {
      const result = await saveEmergencyFundAction(prev, formData);
      if (result.ok) {
        setEditing(false);
      }
      return result;
    },
    initialState,
  );
  const balance = digits ? Number(digits) : 0;
  const monthlyExpense = monthlyExpenseBasis(expense, saving);
  const tenths = monthsCoveredTenths(balance, monthlyExpense);
  const targetAmount = emergencyTargetAmount(monthlyExpense, targetMonths);
  const shortfall = emergencyShortfall(balance, monthlyExpense, targetMonths);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Dana darurat</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cadangan untuk 3–6 bulan pengeluaran, terpisah dari kas belanja harian.
        </p>
      </div>

      <section className="rounded-xl border p-4">
        <p className="text-sm text-muted-foreground">Saldo cadangan</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {fund ? formatRupiah(fund.balance) : "Belum diisi"}
        </p>
        <p className="mt-3 text-sm text-muted-foreground capitalize">
          Pengeluaran {monthLabel} tanpa tabungan
        </p>
        <p className="mt-1 font-semibold">{formatRupiah(monthlyExpense)}</p>
        {fund && tenths !== null ? (
          <>
            <p className="mt-3 text-sm text-muted-foreground">Kecukupan</p>
            <p className="mt-1 font-semibold">{formatMonthsCovered(tenths)}</p>
            <p className="mt-3 text-sm text-muted-foreground">
              Target {fund.targetMonths} bulan
            </p>
            <p className="mt-1 font-semibold">{formatRupiah(
              emergencyTargetAmount(monthlyExpense, fund.targetMonths),
            )}</p>
          </>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            Isi saldo cadangan agar checkup bisa menilai ketahanan rumah tangga.
          </p>
        )}
      </section>

      {editing ? (
        <form action={action} className="flex flex-col gap-4">
          <input type="hidden" name="balance" value={String(balance)} />
          <input type="hidden" name="targetMonths" value={String(targetMonths)} />
          <p className="text-sm font-medium">Saldo baru</p>
          <AmountKeypad digits={digits} onChange={setDigits} />
          <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">Target bulan pengeluaran</p>
            <div className="grid grid-cols-4 gap-2">
              {TARGET_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={cn(
                    "min-h-11 rounded-xl border text-sm font-medium",
                    targetMonths === option && "border-foreground",
                  )}
                  onClick={() => setTargetMonths(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          {monthlyExpense > 0 ? (
            <p className="text-sm text-muted-foreground">
              {`Target ${targetMonths} bulan = ${formatRupiah(targetAmount)}.${
                shortfall > 0
                  ? ` Masih kurang ${formatRupiah(shortfall)}.`
                  : " Target sudah tercapai."
              }`}
            </p>
          ) : null}
          {state.error ? (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          ) : null}
          {state.ok ? (
            <p className="text-sm text-muted-foreground">Dana darurat tersimpan.</p>
          ) : null}
          <Button type="submit" className="min-h-11" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan saldo"}
          </Button>
          {fund ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => {
                setDigits(String(fund.balance));
                setTargetMonths(fund.targetMonths);
                setEditing(false);
              }}
            >
              Batal
            </Button>
          ) : null}
        </form>
      ) : (
        <Button
          type="button"
          className="min-h-11"
          onClick={() => setEditing(true)}
        >
          Perbarui saldo
        </Button>
      )}

      <p className="text-sm text-muted-foreground">
        Catat pindah uang ke cadangan sebagai pengeluaran kategori Tabungan, lalu
        perbarui saldo di sini.{" "}
        <DariLink href="/utang" className="font-medium text-foreground underline">
          Lihat utang berjalan
        </DariLink>
        .
      </p>
    </div>
  );
}
