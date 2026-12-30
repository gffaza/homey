import Link from "next/link";

import { MonthNav } from "@/features/dashboard/month-nav";
import {
  checkupStatusLabel,
  evaluateCheckup,
  type CheckupStatus,
} from "@/lib/checkup";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

function statusClass(status: CheckupStatus) {
  if (status === "pass") return "text-foreground";
  if (status === "warn") return "text-amber-700 dark:text-amber-400";
  if (status === "fail") return "text-destructive";
  return "text-muted-foreground";
}

export function CheckupBoard({
  month,
  income,
  expense,
  living,
  installment,
  saving,
  emergencyBalance,
  emergencyTargetMonths,
  hasAssetRecords,
  totalAssets,
  totalDebt,
}: {
  month: string;
  income: number;
  expense: number;
  living: number;
  installment: number;
  saving: number;
  emergencyBalance: number | null;
  emergencyTargetMonths: number;
  hasAssetRecords: boolean;
  totalAssets: number;
  totalDebt: number;
}) {
  const metrics = evaluateCheckup({
    income,
    expense,
    living,
    installment,
    saving,
    emergencyBalance,
    emergencyTargetMonths,
    hasAssetRecords,
    totalAssets,
    totalDebt,
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Checkup</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rasio kesehatan keuangan rumah tangga bulan ini.
        </p>
      </div>
      <MonthNav month={month} basePath="/checkup" />
      <p className="text-sm text-muted-foreground">
        Pastikan kategori sudah dikelompokkan di{" "}
        <Link href="/kategori" className="font-medium text-foreground underline">
          Kategori
        </Link>
        . Isi{" "}
        <Link
          href="/dana-darurat"
          className="font-medium text-foreground underline"
        >
          dana darurat
        </Link>{" "}
        dan{" "}
        <Link href="/utang" className="font-medium text-foreground underline">
          utang berjalan
        </Link>
        , lalu akun aset di{" "}
        <Link href="/kekayaan" className="font-medium text-foreground underline">
          kekayaan bersih
        </Link>
        .
      </p>
      <ul className="flex flex-col gap-3">
        {metrics.map((metric) => (
          <li key={metric.id} className="rounded-xl border p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{metric.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{metric.formula}</p>
              </div>
              <p className="shrink-0 text-lg font-semibold">
                {metric.id === "cashflow" && metric.amount !== null
                  ? formatRupiah(metric.amount)
                  : metric.displayValue}
              </p>
            </div>
            <p className="mt-3 text-sm">Rekomendasi: {metric.recommendation}</p>
            <p className={cn("mt-1 text-sm font-medium", statusClass(metric.status))}>
              {checkupStatusLabel(metric.status)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{metric.hint}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
