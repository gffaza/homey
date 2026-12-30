import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PayBillButton } from "@/features/bills/pay-bill-button";
import { MonthNav } from "@/features/dashboard/month-nav";
import type {
  DashboardBill,
  DashboardReminder,
  MonthlySummary,
} from "@/features/dashboard/types";
import { CompleteReminderButton } from "@/features/reminders/complete-reminder-button";
import { formatShortDate } from "@/lib/dates";
import { formatRupiah } from "@/lib/money";
import { withDari } from "@/lib/nav";

const chartColors = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
] as const;

const FROM_HOME = "/";

export function DashboardBoard({
  month,
  summary,
  weekBills,
  monthBills,
  todayReminders,
  emergencyBalance,
  remainingDebt,
  envelopeRemaining,
  netWorth,
  yearEndBalance,
  projectionYear,
}: {
  month: string;
  summary: MonthlySummary;
  weekBills: DashboardBill[];
  monthBills: DashboardBill[];
  todayReminders: DashboardReminder[];
  emergencyBalance: number | null;
  remainingDebt: number;
  envelopeRemaining: {
    id: string;
    title: string;
    remaining: number;
  }[];
  netWorth: number | null;
  yearEndBalance: number;
  projectionYear: number;
}) {
  const weekIds = new Set(weekBills.map((bill) => bill.id));
  const remainingMonthBills = monthBills.filter((bill) => !weekIds.has(bill.id));
  const maxCategoryTotal = summary.categories.reduce(
    (max, category) => Math.max(max, category.total),
    0,
  );
  const hasDueItems = weekBills.length > 0 || todayReminders.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Beranda</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sisa bulan ini, tagihan, dan catatan harian.
        </p>
      </div>

      <MonthNav month={month} />

      <section className="rounded-xl border border-primary/20 bg-accent/40 p-4">
        <p className="text-sm text-muted-foreground">Sisa bulan ini</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight">
          {formatRupiah(summary.balance)}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Pemasukan dikurangi semua pengeluaran, termasuk tabungan dan cicilan.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Pemasukan</p>
            <p className="mt-1 font-semibold">{formatRupiah(summary.income)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Belanja harian</p>
            <p className="mt-1 font-semibold">
              {formatRupiah(summary.consumption)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Tabungan</p>
            <p className="mt-1 font-semibold">{formatRupiah(summary.saving)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Cicilan</p>
            <p className="mt-1 font-semibold">
              {formatRupiah(summary.installment)}
            </p>
          </div>
        </div>
        <Link
          href={withDari(`/checkup?bulan=${month}`, FROM_HOME)}
          className="mt-4 flex min-h-11 items-center justify-center rounded-xl bg-primary px-3 text-sm font-medium text-primary-foreground"
        >
          Lihat checkup
        </Link>
      </section>

      {hasDueItems ? (
        <>
          {weekBills.length > 0 ? (
            <BillSection
              title="Tagihan 7 hari ke depan"
              empty="Tidak ada tagihan yang jatuh tempo dalam 7 hari."
              bills={weekBills}
              manageHref={withDari("/tagihan", FROM_HOME)}
            />
          ) : null}
          {todayReminders.length > 0 ? (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-medium text-muted-foreground">
                  Reminder hari ini
                </h2>
                <Link
                  href="/reminder"
                  className="flex min-h-11 items-center text-sm font-medium"
                >
                  Lihat reminder
                </Link>
              </div>
              <ul className="flex flex-col gap-3">
                {todayReminders.map((reminder) => (
                  <li key={reminder.id} className="rounded-xl border p-3">
                    <p className="font-medium">{reminder.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {reminder.time.replace(":", ".")} · {reminder.repeatLabel}
                    </p>
                    <div className="mt-3">
                      <CompleteReminderButton reminderId={reminder.id} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </>
      ) : (
        <p className="rounded-xl border px-3 py-4 text-sm text-muted-foreground">
          Tidak ada tagihan 7 hari ke depan atau reminder hari ini.
        </p>
      )}

      <Link
        href={withDari("/belanja", FROM_HOME)}
        className="flex min-h-11 items-center justify-between rounded-xl border px-3 text-sm font-medium"
      >
        Daftar belanja
        <span className="text-muted-foreground">Buka</span>
      </Link>

      <section className="rounded-xl border p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            Sisa amplop bulan ini
          </h2>
          <Link
            href={withDari(`/amplop?bulan=${month}`, FROM_HOME)}
            className="flex min-h-11 items-center text-sm font-medium"
          >
            Lihat amplop
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {envelopeRemaining.map((envelope) => (
            <div key={envelope.id} className="min-w-0">
              <p className="truncate text-xs text-muted-foreground">
                {envelope.title}
              </p>
              <p
                className={
                  envelope.remaining < 0
                    ? "mt-1 text-sm font-semibold text-destructive"
                    : "mt-1 text-sm font-semibold"
                }
              >
                {formatRupiah(envelope.remaining)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Kesehatan keuangan
        </h2>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={withDari("/dana-darurat", FROM_HOME)}
            className="flex min-h-11 flex-col justify-center rounded-xl border px-3 py-3"
          >
            <span className="text-sm text-muted-foreground">Dana darurat</span>
            <span className="mt-1 font-semibold">
              {emergencyBalance === null
                ? "Belum diisi"
                : formatRupiah(emergencyBalance)}
            </span>
          </Link>
          <Link
            href={withDari("/utang", FROM_HOME)}
            className="flex min-h-11 flex-col justify-center rounded-xl border px-3 py-3"
          >
            <span className="text-sm text-muted-foreground">Sisa utang</span>
            <span className="mt-1 font-semibold">
              {formatRupiah(remainingDebt)}
            </span>
          </Link>
          <Link
            href={withDari("/kekayaan", FROM_HOME)}
            className="flex min-h-11 flex-col justify-center rounded-xl border px-3 py-3"
          >
            <span className="text-sm text-muted-foreground">Kekayaan bersih</span>
            <span className="mt-1 font-semibold">
              {netWorth === null ? "Belum diisi" : formatRupiah(netWorth)}
            </span>
          </Link>
          <Link
            href={withDari(`/proyeksi?tahun=${projectionYear}`, FROM_HOME)}
            className="flex min-h-11 flex-col justify-center rounded-xl border px-3 py-3"
          >
            <span className="text-sm text-muted-foreground">
              Sisa sampai Desember
            </span>
            <span className="mt-1 font-semibold">
              {formatRupiah(yearEndBalance)}
            </span>
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">
          Pengeluaran per kategori
        </h2>
        {summary.categories.length === 0 ? (
          <EmptyState
            title="Belum ada pengeluaran"
            description="Catat transaksi dengan tombol + di bawah."
          />
        ) : (
          <ul className="flex flex-col gap-3 rounded-xl border p-3">
            {summary.categories.map((category, index) => {
              const width =
                maxCategoryTotal === 0
                  ? 0
                  : Math.max(
                      6,
                      Math.round((category.total / maxCategoryTotal) * 100),
                    );

              return (
                <li key={category.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate font-medium">
                      {category.name}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {formatRupiah(category.total)}
                    </span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${chartColors[index % chartColors.length]}`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {remainingMonthBills.length > 0 ? (
        <BillSection
          title="Tagihan belum lunas bulan ini"
          empty="Semua tagihan bulan ini sudah lunas."
          bills={remainingMonthBills}
          manageHref={withDari("/tagihan", FROM_HOME)}
        />
      ) : null}
    </div>
  );
}

function BillSection({
  title,
  empty,
  bills,
  manageHref,
}: {
  title: string;
  empty: string;
  bills: DashboardBill[];
  manageHref: string;
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
        <Link
          href={manageHref}
          className="flex min-h-11 items-center text-sm font-medium"
        >
          Kelola tagihan
        </Link>
      </div>
      {bills.length === 0 ? (
        <p className="rounded-xl border px-3 py-4 text-sm text-muted-foreground">
          {empty}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {bills.map((bill) => (
            <li key={bill.id} className="rounded-xl border p-3">
              <div className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{bill.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {formatShortDate(bill.nextDueDate)}
                  </span>
                </span>
                <span className="shrink-0 text-sm font-semibold">
                  {formatRupiah(bill.amount)}
                </span>
              </div>
              {bill.statusLabel ? (
                <p className="mt-2 text-sm font-medium">{bill.statusLabel}</p>
              ) : null}
              <div className="mt-3">
                <PayBillButton
                  billId={bill.id}
                  expectedDueDate={bill.nextDueDate}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
