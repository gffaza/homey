import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { DashboardBoard } from "@/features/dashboard/dashboard-board";
import {
  getBillsDueWithinDays,
  getMonthlySummary,
  getTodayReminders,
  getUnpaidBillsForMonth,
} from "@/features/dashboard/data";
import { getRunningDebts, remainingDebtTotal } from "@/features/debts/data";
import { getEmergencyFund } from "@/features/emergency/data";
import {
  currentMonthInJakarta,
  isMonthValue,
  todayInJakarta,
} from "@/lib/dates";
import { connection } from "next/server";

async function BerandaContent({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string | string[] }>;
}) {
  await connection();
  const params = await searchParams;
  const monthParam = typeof params.bulan === "string" ? params.bulan : "";
  const month = isMonthValue(monthParam) ? monthParam : currentMonthInJakarta();
  const today = todayInJakarta();
  const [summary, weekBills, monthBills, todayReminders, fund, debts] =
    await Promise.all([
      getMonthlySummary(month),
      getBillsDueWithinDays(today, 7),
      getUnpaidBillsForMonth(month, today),
      getTodayReminders(today),
      getEmergencyFund(),
      getRunningDebts(),
    ]);

  return (
    <div className="px-4 py-4">
      <DashboardBoard
        month={month}
        summary={summary}
        weekBills={weekBills}
        monthBills={monthBills}
        todayReminders={todayReminders}
        emergencyBalance={fund?.balance ?? null}
        remainingDebt={remainingDebtTotal(debts)}
      />
    </div>
  );
}

export default function BerandaPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <BerandaContent searchParams={searchParams} />
    </Suspense>
  );
}
