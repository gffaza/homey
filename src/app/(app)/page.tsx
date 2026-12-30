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
import { getEnvelopeTemplate } from "@/features/envelopes/data";
import { getYearProjection } from "@/features/projection/data";
import { getWealthPosition } from "@/features/wealth/data";
import {
  currentMonthInJakarta,
  isMonthValue,
  todayInJakarta,
} from "@/lib/dates";
import { evaluateEnvelopes } from "@/lib/envelopes";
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
  const [
    summary,
    weekBills,
    monthBills,
    todayReminders,
    fund,
    debts,
    template,
    wealth,
    yearProjection,
  ] = await Promise.all([
    getMonthlySummary(month),
    getBillsDueWithinDays(today, 7),
    getUnpaidBillsForMonth(month, today),
    getTodayReminders(today),
    getEmergencyFund(),
    getRunningDebts(),
    getEnvelopeTemplate(),
    getWealthPosition(),
    getYearProjection(Number(month.slice(0, 4))),
  ]);
  const envelopePlan = evaluateEnvelopes({
    income: summary.income,
    living: summary.living,
    wants: summary.wants,
    saving: summary.saving,
    installment: summary.installment,
    other: summary.other,
    template,
  });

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
        netWorth={wealth.hasAssetRecords ? wealth.netWorth : null}
        yearEndBalance={yearProjection.yearEndBalance}
        projectionYear={yearProjection.year}
        envelopeRemaining={envelopePlan.envelopes.map((envelope) => ({
          id: envelope.id,
          title: envelope.title,
          remaining: envelope.remaining,
        }))}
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
    <Suspense fallback={<LoadingSkeleton title="Beranda" />}>
      <BerandaContent searchParams={searchParams} />
    </Suspense>
  );
}
