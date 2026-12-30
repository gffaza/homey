import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { CheckupBoard } from "@/features/checkup/checkup-board";
import { getMonthlySummary } from "@/features/dashboard/data";
import { getEmergencyFund } from "@/features/emergency/data";
import { getWealthPosition } from "@/features/wealth/data";
import { currentMonthInJakarta, isMonthValue } from "@/lib/dates";
import { DEFAULT_EMERGENCY_TARGET_MONTHS } from "@/lib/emergency";
import { connection } from "next/server";

async function CheckupContent({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string | string[] }>;
}) {
  await connection();
  const params = await searchParams;
  const monthParam = typeof params.bulan === "string" ? params.bulan : "";
  const month = isMonthValue(monthParam) ? monthParam : currentMonthInJakarta();
  const [summary, fund, wealth] = await Promise.all([
    getMonthlySummary(month),
    getEmergencyFund(),
    getWealthPosition(),
  ]);

  return (
    <div className="px-4 py-4">
      <PageBack />
      <CheckupBoard
        month={month}
        income={summary.income}
        expense={summary.expense}
        living={summary.living}
        installment={summary.installment}
        saving={summary.saving}
        emergencyBalance={fund?.balance ?? null}
        emergencyTargetMonths={
          fund?.targetMonths ?? DEFAULT_EMERGENCY_TARGET_MONTHS
        }
        hasAssetRecords={wealth.hasAssetRecords}
        totalAssets={wealth.totalAssets}
        totalDebt={wealth.totalDebt}
      />
    </div>
  );
}

export default function CheckupPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<LoadingSkeleton title="Checkup" />}>
      <CheckupContent searchParams={searchParams} />
    </Suspense>
  );
}
