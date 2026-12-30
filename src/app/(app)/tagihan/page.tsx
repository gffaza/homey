import { Suspense } from "react";

import { EmptyState } from "@/components/empty-state";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { BillsBoard } from "@/features/bills/bills-board";
import { getBillsForMonth, getExpenseCategories } from "@/features/bills/data";
import {
  currentMonthInJakarta,
  formatMonthLabel,
  todayInJakarta,
} from "@/lib/dates";
import { connection } from "next/server";

async function TagihanContent() {
  await connection();
  const today = todayInJakarta();
  const month = currentMonthInJakarta();
  const [categories, bills] = await Promise.all([
    getExpenseCategories(),
    getBillsForMonth(month, today),
  ]);

  if (categories.length === 0) {
    return (
      <div className="px-4 py-4">
        <PageBack />
        <h1 className="text-xl font-semibold tracking-tight">Tagihan rutin</h1>
        <EmptyState
          title="Kategori belum siap"
          description="Kategori pengeluaran rumah tangga belum tersedia."
        />
      </div>
    );
  }

  return (
    <div className="px-4 py-4">
      <PageBack />
      <BillsBoard
        unpaid={bills.unpaid}
        paid={bills.paid}
        inactive={bills.inactive}
        categories={categories}
        today={today}
        monthLabel={formatMonthLabel(month)}
      />
    </div>
  );
}

export default function TagihanPage() {
  return (
    <Suspense fallback={<LoadingSkeleton title="Tagihan rutin" />}>
      <TagihanContent />
    </Suspense>
  );
}
