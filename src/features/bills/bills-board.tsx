"use client";

import { useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { BillSheet } from "@/features/bills/bill-sheet";
import { PayBillButton } from "@/features/bills/pay-bill-button";
import type {
  BillCategoryOption,
  BillDraft,
  PaidBillItem,
  RecurringBillItem,
} from "@/features/bills/types";
import { dueDateOnOrAfter } from "@/lib/bill-dates";
import { formatShortDate } from "@/lib/dates";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

function emptyDraft(
  categories: BillCategoryOption[],
  today: string,
): BillDraft {
  const firstCategory = categories.find((category) => category.is_active);
  const dueDay = Number(today.slice(8, 10));

  return {
    name: "",
    amount: 0,
    categoryId: firstCategory?.id ?? "",
    dueDay,
    nextDueDate: dueDateOnOrAfter(today, dueDay),
    active: true,
  };
}

function toDraft(bill: RecurringBillItem): BillDraft {
  return {
    id: bill.id,
    name: bill.name,
    amount: bill.amount,
    categoryId: bill.categoryId,
    dueDay: bill.dueDay,
    nextDueDate: bill.nextDueDate,
    active: bill.active,
  };
}

export function BillsBoard({
  unpaid,
  paid,
  inactive,
  categories,
  today,
  monthLabel,
}: {
  unpaid: RecurringBillItem[];
  paid: PaidBillItem[];
  inactive: RecurringBillItem[];
  categories: BillCategoryOption[];
  today: string;
  monthLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<BillDraft | null>(null);
  const [session, setSession] = useState(0);

  function openCreate() {
    setDraft(emptyDraft(categories, today));
    setSession((value) => value + 1);
    setOpen(true);
  }

  function openEdit(bill: RecurringBillItem) {
    setDraft(toDraft(bill));
    setSession((value) => value + 1);
    setOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Tagihan rutin</h1>
          <p className="mt-1 text-sm text-muted-foreground capitalize">
            {monthLabel}
          </p>
        </div>
        <Button type="button" className="min-h-11" onClick={openCreate}>
          Tambah tagihan
        </Button>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Belum dibayar
        </h2>
        {unpaid.length === 0 ? (
          <EmptyState
            title="Tidak ada tagihan bulan ini"
            description="Tambah tagihan rutin supaya jatuh tempo terlihat di sini."
            action={
              <Button type="button" className="min-h-11" onClick={openCreate}>
                Tambah tagihan
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {unpaid.map((bill) => (
              <li key={bill.id} className="rounded-xl border p-3">
                <button
                  type="button"
                  className="flex min-h-11 w-full items-start justify-between gap-3 text-left"
                  onClick={() => openEdit(bill)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{bill.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {bill.categoryName} · {formatShortDate(bill.nextDueDate)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold">
                    {formatRupiah(bill.amount)}
                  </span>
                </button>
                {bill.statusLabel ? (
                  <p
                    className={cn(
                      "mt-2 text-sm font-medium",
                      bill.status === "overdue" && "text-destructive",
                      bill.status === "today" && "text-foreground",
                      bill.status === "soon" && "text-amber-700 dark:text-amber-400",
                    )}
                  >
                    {bill.statusLabel}
                  </p>
                ) : null}
                <div className="mt-3">
                  <PayBillButton
                    billId={bill.id}
                    expectedDueDate={bill.nextDueDate}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Sudah dibayar
        </h2>
        {paid.length === 0 ? (
          <EmptyState
            title="Belum ada tagihan lunas"
            description="Tagihan yang ditandai lunas bulan ini akan muncul di sini."
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {paid.map((item) => (
              <li
                key={item.id}
                className="flex min-h-14 items-center justify-between gap-3 rounded-xl border px-3 py-2"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{item.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    Dibayar {formatShortDate(item.paidOn)}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold">
                  {formatRupiah(item.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {inactive.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">Nonaktif</h2>
          <ul className="flex flex-col gap-2">
            {inactive.map((bill) => (
              <li key={bill.id}>
                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left"
                  onClick={() => openEdit(bill)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{bill.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      Setiap tanggal {bill.dueDay}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {formatRupiah(bill.amount)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {draft ? (
        <BillSheet
          key={session}
          open={open}
          draft={draft}
          categories={categories}
          today={today}
          onOpenChange={setOpen}
        />
      ) : null}
    </div>
  );
}
