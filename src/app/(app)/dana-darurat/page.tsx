import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { getMonthlySummary } from "@/features/dashboard/data";
import { EmergencyBoard } from "@/features/emergency/emergency-board";
import { getEmergencyFund } from "@/features/emergency/data";
import {
  currentMonthInJakarta,
  formatMonthLabel,
} from "@/lib/dates";
import { connection } from "next/server";

async function DanaDaruratContent() {
  await connection();
  const month = currentMonthInJakarta();
  const [fund, summary] = await Promise.all([
    getEmergencyFund(),
    getMonthlySummary(month),
  ]);

  return (
    <div className="px-4 py-4">
      <PageBack />
      <EmergencyBoard
        fund={fund}
        expense={summary.expense}
        saving={summary.saving}
        monthLabel={formatMonthLabel(month)}
      />
    </div>
  );
}

export default function DanaDaruratPage() {
  return (
    <Suspense fallback={<LoadingSkeleton title="Dana darurat" />}>
      <DanaDaruratContent />
    </Suspense>
  );
}
