import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { getMonthlySummary } from "@/features/dashboard/data";
import { DebtsBoard } from "@/features/debts/debts-board";
import { getRunningDebts } from "@/features/debts/data";
import {
  currentMonthInJakarta,
  formatMonthLabel,
} from "@/lib/dates";
import { connection } from "next/server";

async function UtangContent() {
  await connection();
  const month = currentMonthInJakarta();
  const [debts, summary] = await Promise.all([
    getRunningDebts(),
    getMonthlySummary(month),
  ]);

  return (
    <div className="px-4 py-4">
      <PageBack />
      <DebtsBoard
        debts={debts}
        installmentPaid={summary.installment}
        monthLabel={formatMonthLabel(month)}
      />
    </div>
  );
}

export default function UtangPage() {
  return (
    <Suspense fallback={<LoadingSkeleton title="Utang berjalan" />}>
      <UtangContent />
    </Suspense>
  );
}
