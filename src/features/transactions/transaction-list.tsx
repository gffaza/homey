"use client";

import { useTransactionComposer } from "@/features/transactions/composer";
import type { TransactionListItem } from "@/features/transactions/types";
import { formatGroupDate } from "@/lib/dates";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

export function TransactionList({
  transactions,
}: {
  transactions: TransactionListItem[];
}) {
  const { openEdit } = useTransactionComposer();
  const groups = new Map<string, TransactionListItem[]>();

  for (const transaction of transactions) {
    const current = groups.get(transaction.date) ?? [];
    current.push(transaction);
    groups.set(transaction.date, current);
  }

  return (
    <div className="flex flex-col gap-5">
      {[...groups.entries()].map(([date, items]) => (
        <section key={date} className="flex flex-col gap-2">
          <h2 className="text-sm font-medium capitalize text-muted-foreground">
            {formatGroupDate(date)}
          </h2>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left"
                  onClick={() =>
                    openEdit({
                      id: item.id,
                      type: item.type,
                      amount: item.amount,
                      categoryId: item.categoryId,
                      date: item.date,
                      note: item.note ?? "",
                    })
                  }
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {item.categoryName}
                    </span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {item.note || (item.type === "income" ? "Pemasukan" : "Pengeluaran")}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-sm font-semibold",
                      item.type === "income"
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-foreground",
                    )}
                  >
                    {item.type === "income" ? "+" : "−"}
                    {formatRupiah(item.amount)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
