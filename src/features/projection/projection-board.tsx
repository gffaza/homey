import { DariLink } from "@/components/dari-link";
import { YearNav } from "@/features/projection/year-nav";
import { formatMonthLabel } from "@/lib/dates";
import { formatRupiah } from "@/lib/money";
import type { YearProjection } from "@/lib/projection";

export function ProjectionBoard({ projection }: { projection: YearProjection }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Proyeksi tahunan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sisa sampai Desember, dari sisa aktual plus perkiraan bulan depan.
        </p>
      </div>

      <YearNav year={projection.year} />

      <section className="rounded-xl border p-4">
        <p className="text-sm text-muted-foreground">Sisa sampai Desember</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {formatRupiah(projection.yearEndBalance)}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Sisa aktual</p>
            <p className="mt-1 font-semibold">
              {formatRupiah(projection.actualBalance)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Proyeksi sisa bulan</p>
            <p className="mt-1 font-semibold">
              {formatRupiah(projection.projectedBalance)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Bonus tercatat</p>
            <p className="mt-1 font-semibold">
              {formatRupiah(projection.bonusRecorded)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Bulan tersisa</p>
            <p className="mt-1 font-semibold">{projection.remainingMonths}</p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Sisa bulan = pemasukan − pengeluaran. Bonus sudah masuk sisa aktual.
          Bulan depan memakai sisa biasa {formatRupiah(projection.baselineRegularBalance)}{" "}
          tanpa bonus.
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Per bulan</h2>
        <ul className="flex flex-col gap-2">
          {projection.months.map((month) => (
            <li
              key={month.month}
              className="flex min-h-14 items-center justify-between gap-3 rounded-xl border px-3 py-2"
            >
              <span>
                <span className="block font-medium capitalize">
                  {formatMonthLabel(month.month)}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {month.kind === "actual" ? "Aktual" : "Proyeksi"}
                  {month.bonus > 0 ? ` · Bonus ${formatRupiah(month.bonus)}` : ""}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold">
                {formatRupiah(month.balance)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-muted-foreground">
        Catat lembur, bonus, atau pemasukan ekstra di kategori Bonus. Lihat{" "}
        <DariLink
          href="/checkup"
          className="font-medium text-foreground underline"
        >
          checkup
        </DariLink>{" "}
        untuk rasio bulan ini.
      </p>
    </div>
  );
}
