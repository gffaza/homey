import { Suspense } from "react";

import { EmptyState } from "@/components/empty-state";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import {
  getHouseholdCategories,
  getTransactionsForMonth,
} from "@/features/transactions/data";
import { TransactionFilters } from "@/features/transactions/filters";
import { TransactionList } from "@/features/transactions/transaction-list";
import {
  currentMonthInJakarta,
  isMonthValue,
} from "@/lib/dates";
import { connection } from "next/server";

async function TransaksiContent({
  searchParams,
}: {
  searchParams: Promise<{
    bulan?: string | string[];
    jenis?: string | string[];
    kategori?: string | string[];
  }>;
}) {
  await connection();
  const params = await searchParams;
  const monthParam = typeof params.bulan === "string" ? params.bulan : "";
  const month = isMonthValue(monthParam) ? monthParam : currentMonthInJakarta();
  const typeParam = typeof params.jenis === "string" ? params.jenis : "all";
  const type =
    typeParam === "income" || typeParam === "expense" ? typeParam : "all";
  const categoryId =
    typeof params.kategori === "string" ? params.kategori : "all";

  const [categories, transactions] = await Promise.all([
    getHouseholdCategories(),
    getTransactionsForMonth({ month, type, categoryId }),
  ]);

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Transaksi</h1>
        <a
          href={`/ekspor?bulan=${month}`}
          className="flex min-h-11 items-center text-sm font-medium"
        >
          Unduh CSV
        </a>
      </div>
      <Suspense>
        <TransactionFilters month={month} categories={categories} />
      </Suspense>
      {transactions.length === 0 ? (
        <EmptyState
          title="Belum ada transaksi"
          description="Catat pemasukan atau pengeluaran dengan tombol +."
        />
      ) : (
        <TransactionList transactions={transactions} />
      )}
    </div>
  );
}

export default function TransaksiPage({
  searchParams,
}: {
  searchParams: Promise<{
    bulan?: string | string[];
    jenis?: string | string[];
    kategori?: string | string[];
  }>;
}) {
  return (
    <Suspense fallback={<LoadingSkeleton title="Transaksi" />}>
      <TransaksiContent searchParams={searchParams} />
    </Suspense>
  );
}
