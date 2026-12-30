import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { getMonthlySummary } from "@/features/dashboard/data";
import { EnvelopeBoard } from "@/features/envelopes/envelope-board";
import { getEnvelopeTemplate } from "@/features/envelopes/data";
import { currentMonthInJakarta, isMonthValue } from "@/lib/dates";
import { connection } from "next/server";

async function AmplopContent({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string | string[] }>;
}) {
  await connection();
  const params = await searchParams;
  const monthParam = typeof params.bulan === "string" ? params.bulan : "";
  const month = isMonthValue(monthParam) ? monthParam : currentMonthInJakarta();
  const [summary, template] = await Promise.all([
    getMonthlySummary(month),
    getEnvelopeTemplate(),
  ]);

  return (
    <div className="px-4 py-4">
      <PageBack />
      <EnvelopeBoard
        month={month}
        income={summary.income}
        living={summary.living}
        wants={summary.wants}
        saving={summary.saving}
        installment={summary.installment}
        other={summary.other}
        template={template}
      />
    </div>
  );
}

export default function AmplopPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<LoadingSkeleton title="Amplop anggaran" />}>
      <AmplopContent searchParams={searchParams} />
    </Suspense>
  );
}
