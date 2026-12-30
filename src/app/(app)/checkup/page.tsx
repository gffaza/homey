import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { CheckupBoard } from "@/features/checkup/checkup-board";
import { getMonthlySummary } from "@/features/dashboard/data";
import { currentMonthInJakarta, isMonthValue } from "@/lib/dates";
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
  const summary = await getMonthlySummary(month);

  return (
    <div className="px-4 py-4">
      <CheckupBoard
        month={month}
        income={summary.income}
        expense={summary.expense}
        living={summary.living}
        installment={summary.installment}
        saving={summary.saving}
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
    <Suspense fallback={<LoadingSkeleton />}>
      <CheckupContent searchParams={searchParams} />
    </Suspense>
  );
}
