import { DariLink } from "@/components/dari-link";
import { MonthNav } from "@/features/dashboard/month-nav";
import {
  checkupStatusLabel,
  evaluateCheckup,
  type CheckupStatus,
} from "@/lib/checkup";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

function statusChipClass(status: CheckupStatus) {
  if (status === "pass") {
    return "bg-primary/10 text-primary";
  }
  if (status === "warn") {
    return "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300";
  }
  if (status === "fail") {
    return "bg-destructive/10 text-destructive";
  }
  return "bg-muted text-muted-foreground";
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
  const needsSetup =
    emergencyBalance == null || !hasAssetRecords;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Checkup</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Rasio kesehatan keuangan rumah tangga bulan ini.
        </p>
      </div>
      <MonthNav month={month} basePath="/checkup" />
      {needsSetup ? (
        <p className="text-sm text-muted-foreground">
          Lengkapi{" "}
          <DariLink
            href="/dana-darurat"
            className="font-medium text-foreground underline"
          >
            dana darurat
          </DariLink>
          ,{" "}
          <DariLink
            href="/utang"
            className="font-medium text-foreground underline"
          >
            utang berjalan
          </DariLink>
          , dan{" "}
          <DariLink
            href="/kekayaan"
            className="font-medium text-foreground underline"
          >
            kekayaan bersih
          </DariLink>{" "}
          agar semua rasio bisa dinilai. Kelompok kategori ada di{" "}
          <DariLink
            href="/kategori"
            className="font-medium text-foreground underline"
          >
            Kategori
          </DariLink>
          .
        </p>
      ) : null}
      <ul className="flex flex-col gap-3">
        {metrics.map((metric) => (
          <li key={metric.id} className="rounded-xl border p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="min-w-0 font-medium">{metric.title}</p>
              <p className="shrink-0 text-lg font-semibold">
                {metric.id === "cashflow" && metric.amount !== null
                  ? formatRupiah(metric.amount)
                  : metric.displayValue}
              </p>
            </div>
            <p
              className={cn(
                "mt-3 inline-flex min-h-8 items-center rounded-full px-2.5 text-sm font-medium",
                statusChipClass(metric.status),
              )}
            >
              {checkupStatusLabel(metric.status)}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{metric.hint}</p>
            <details className="mt-3">
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium">
                Lihat rumus
              </summary>
              <p className="text-sm text-muted-foreground">{metric.formula}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Rekomendasi: {metric.recommendation}
              </p>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}
