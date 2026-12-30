"use client";

import { useState } from "react";

import { DariLink } from "@/components/dari-link";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { DebtSheet } from "@/features/debts/debt-sheet";
import {
  plannedInstallmentTotal,
  remainingDebtTotal,
} from "@/features/debts/totals";
import type { DebtDraft, RunningDebt } from "@/features/debts/types";
import { formatRupiah } from "@/lib/money";

function emptyDraft(): DebtDraft {
  return {
    name: "",
    remainingAmount: 0,
    monthlyInstallment: null,
    tenor: "short",
    isActive: true,
  };
}

function toDraft(debt: RunningDebt): DebtDraft {
  return {
    id: debt.id,
    name: debt.name,
    remainingAmount: debt.remainingAmount,
    monthlyInstallment: debt.monthlyInstallment,
    tenor: debt.tenor,
    isActive: debt.isActive,
  };
}

export function DebtsBoard({
  debts,
  installmentPaid,
  monthLabel,
}: {
  debts: RunningDebt[];
  installmentPaid: number;
  monthLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DebtDraft | null>(null);
  const [session, setSession] = useState(0);
  const active = debts.filter((debt) => debt.isActive);
  const inactive = debts.filter((debt) => !debt.isActive);
  const remaining = remainingDebtTotal(debts);
  const planned = plannedInstallmentTotal(debts);

  function openCreate() {
    setDraft(emptyDraft());
    setSession((value) => value + 1);
    setOpen(true);
  }

  function openEdit(debt: RunningDebt) {
    setDraft(toDraft(debt));
    setSession((value) => value + 1);
    setOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Utang berjalan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Sisa utang konsumsi, terpisah dari tagihan listrik atau internet.
          </p>
        </div>
        <Button type="button" className="min-h-11" onClick={openCreate}>
          Tambah utang
        </Button>
      </div>

      <section className="rounded-xl border p-4">
        <p className="text-sm text-muted-foreground">Total sisa utang</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {formatRupiah(remaining)}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-sm text-muted-foreground capitalize">
              Cicilan tercatat {monthLabel}
            </p>
            <p className="mt-1 font-semibold">{formatRupiah(installmentPaid)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Cicilan rencana</p>
            <p className="mt-1 font-semibold">{formatRupiah(planned)}</p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Aktif</h2>
        {active.length === 0 ? (
          <EmptyState
            title="Belum ada utang berjalan"
            description="Tambah SPaylater atau cicilan yang masih tersisa."
            action={
              <Button type="button" className="min-h-11" onClick={openCreate}>
                Tambah utang
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {active.map((debt) => (
              <li key={debt.id}>
                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left"
                  onClick={() => openEdit(debt)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{debt.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      Utang {debt.tenor === "long" ? "panjang" : "pendek"}
                      {debt.monthlyInstallment === null
                        ? " · Cicilan belum diisi"
                        : ` · Cicilan ${formatRupiah(debt.monthlyInstallment)} / bulan`}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold">
                    {formatRupiah(debt.remainingAmount)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {inactive.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">Nonaktif</h2>
          <ul className="flex flex-col gap-2">
            {inactive.map((debt) => (
              <li key={debt.id}>
                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left"
                  onClick={() => openEdit(debt)}
                >
                  <span className="min-w-0 truncate font-medium">{debt.name}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {formatRupiah(debt.remainingAmount)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="text-sm text-muted-foreground">
        Setelah membayar cicilan, catat transaksi kategori Cicilan, lalu kurangi
        sisa utang di sini.{" "}
        <DariLink
          href="/dana-darurat"
          className="font-medium text-foreground underline"
        >
          Lihat dana darurat
        </DariLink>
        {" · "}
        <DariLink
          href="/kekayaan"
          className="font-medium text-foreground underline"
        >
          Lihat kekayaan bersih
        </DariLink>
        .
      </p>

      {draft ? (
        <DebtSheet
          key={session}
          open={open}
          draft={draft}
          onOpenChange={setOpen}
        />
      ) : null}
    </div>
  );
}
