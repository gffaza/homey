import { DariLink } from "@/components/dari-link";
import { MonthNav } from "@/features/dashboard/month-nav";
import { EnvelopeTemplateForm } from "@/features/envelopes/envelope-template-form";
import type { EnvelopeTemplateRecord } from "@/features/envelopes/types";
import {
  evaluateEnvelopes,
  envelopeUsagePercent,
} from "@/lib/envelopes";
import { formatRupiah } from "@/lib/money";
import { cn } from "@/lib/utils";

export function EnvelopeBoard({
  month,
  income,
  living,
  wants,
  saving,
  installment,
  other,
  template,
}: {
  month: string;
  income: number;
  living: number;
  wants: number;
  saving: number;
  installment: number;
  other: number;
  template: EnvelopeTemplateRecord;
}) {
  const plan = evaluateEnvelopes({
    income,
    living,
    wants,
    saving,
    installment,
    other,
    template,
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Amplop anggaran</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Bagi pemasukan bulan ini ke kebutuhan, keinginan, dan masa depan.
        </p>
      </div>

      <MonthNav month={month} basePath="/amplop" />

      <section className="rounded-xl border p-4">
        <p className="text-sm text-muted-foreground">Pemasukan bulan ini</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {formatRupiah(plan.income)}
        </p>
        {plan.income === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Belum ada pemasukan di bulan ini. Jatah amplop muncul setelah ada
            pemasukan.
          </p>
        ) : null}
        {!template.saved ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Memakai template awal 50% kebutuhan, 20% keinginan, dan 30% masa
            depan sampai Anda menyimpan.
          </p>
        ) : null}
      </section>

      <ul className="flex flex-col gap-3">
        {plan.envelopes.map((envelope) => {
          const usage = envelopeUsagePercent(envelope.spent, envelope.allocated);

          return (
            <li key={envelope.id} className="rounded-xl border p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{envelope.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {envelope.percent}% dari pemasukan
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm text-muted-foreground">Sisa</p>
                  <p
                    className={cn(
                      "text-lg font-semibold",
                      envelope.remaining < 0 && "text-destructive",
                    )}
                  >
                    {formatRupiah(envelope.remaining)}
                  </p>
                </div>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full",
                    envelope.remaining < 0 ? "bg-destructive" : "bg-chart-1",
                  )}
                  style={{ width: `${usage}%` }}
                />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Jatah</p>
                  <p className="mt-1 font-semibold">
                    {formatRupiah(envelope.allocated)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Terpakai</p>
                  <p className="mt-1 font-semibold">
                    {formatRupiah(envelope.spent)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {envelope.remaining < 0
                  ? `Melewati jatah ${formatRupiah(Math.abs(envelope.remaining))}.`
                  : `Sisa ${formatRupiah(envelope.remaining)}.`}
              </p>
            </li>
          );
        })}
      </ul>

      {plan.roundingRemainder > 0 ? (
        <p className="text-sm text-muted-foreground">
          Sisa pembulatan {formatRupiah(plan.roundingRemainder)} tidak masuk
          amplop mana pun.
        </p>
      ) : null}

      {plan.unassignedSpent > 0 ? (
        <section className="rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">Di luar amplop</p>
          <p className="mt-1 font-semibold">
            {formatRupiah(plan.unassignedSpent)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Cicilan dan pengeluaran Lainnya tidak mengurangi ketiga amplop di
            atas. Kelompok kategori bisa diubah di{" "}
            <DariLink
              href="/kategori"
              className="font-medium text-foreground underline"
            >
              Kategori
            </DariLink>
            .
          </p>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Ubah persen</h2>
        <EnvelopeTemplateForm
          livingBps={template.livingBps}
          wantsBps={template.wantsBps}
          futureBps={template.futureBps}
        />
      </section>
    </div>
  );
}
