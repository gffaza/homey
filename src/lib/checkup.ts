import {
  DEFAULT_EMERGENCY_TARGET_MONTHS,
  EMERGENCY_WARN_MONTHS,
  emergencyShortfall,
  formatMonthsCovered,
  monthlyExpenseBasis,
  monthsCoveredTenths,
} from "@/lib/emergency";
import { formatRupiah } from "@/lib/money";

export const CHECKUP_THRESHOLDS = {
  installmentMaxBps: 3000,
  investmentMinBps: 1000,
  investmentMaxBps: 2000,
  livingMaxBps: 6000,
} as const;

export type CheckupStatus = "pass" | "warn" | "fail" | "unavailable";

export type CheckupMetricId =
  | "cashflow"
  | "installment"
  | "investment"
  | "living"
  | "emergency"
  | "solvency";

export type CheckupMetric = {
  id: CheckupMetricId;
  title: string;
  formula: string;
  recommendation: string;
  displayValue: string;
  amount: number | null;
  status: CheckupStatus;
  hint: string;
};

export type CheckupInput = {
  income: number;
  expense: number;
  living: number;
  installment: number;
  saving: number;
  emergencyBalance: number | null;
  emergencyTargetMonths?: number;
  hasAssetRecords?: boolean;
  totalAssets?: number;
  totalDebt?: number;
};

export function ratioBps(numerator: number, denominator: number) {
  if (denominator <= 0) {
    return null;
  }

  return Math.floor((numerator * 10_000) / denominator);
}

export function formatBpsPercent(bps: number) {
  return `${Math.floor(bps / 100)}%`;
}

export function checkupStatusLabel(status: CheckupStatus) {
  if (status === "pass") return "Lulus";
  if (status === "warn") return "Peringatan";
  if (status === "fail") return "Perlu perhatian";
  return "Belum tersedia";
}

function cashflowMetric(income: number, expense: number): CheckupMetric {
  const cashflow = income - expense;
  const empty = income === 0 && expense === 0;

  return {
    id: "cashflow",
    title: "Arus kas",
    formula: "Pemasukan − pengeluaran",
    recommendation: "Harus positif",
    displayValue: empty ? "—" : String(cashflow),
    amount: empty ? null : cashflow,
    status: empty ? "unavailable" : cashflow > 0 ? "pass" : cashflow === 0 ? "warn" : "fail",
    hint: empty
      ? "Belum ada transaksi di bulan ini."
      : cashflow > 0
        ? "Bulan ini masih surplus."
        : cashflow === 0
          ? "Pemasukan habis terpakai, tanpa sisa."
          : "Pengeluaran lebih besar dari pemasukan.",
  };
}

function ratioMetric(options: {
  id: CheckupMetricId;
  title: string;
  formula: string;
  recommendation: string;
  numerator: number;
  income: number;
  statusFor: (bps: number) => CheckupStatus;
  hintFor: (bps: number, status: CheckupStatus) => string;
}): CheckupMetric {
  const bps = ratioBps(options.numerator, options.income);

  if (bps === null) {
    return {
      id: options.id,
      title: options.title,
      formula: options.formula,
      recommendation: options.recommendation,
      displayValue: "—",
      amount: null,
      status: "unavailable",
      hint: "Belum ada pemasukan di bulan ini.",
    };
  }

  const status = options.statusFor(bps);

  return {
    id: options.id,
    title: options.title,
    formula: options.formula,
    recommendation: options.recommendation,
    displayValue: formatBpsPercent(bps),
    amount: null,
    status,
    hint: options.hintFor(bps, status),
  };
}

function solvencyMetric(input: CheckupInput): CheckupMetric {
  const recommendation = "Di atas 100%";
  const formula = "Total aset ÷ total utang";

  if (!input.hasAssetRecords) {
    return {
      id: "solvency",
      title: "Solvabilitas",
      formula,
      recommendation,
      displayValue: "—",
      amount: null,
      status: "unavailable",
      hint: "Isi akun aset atau dana darurat dulu. Sisa utang dicatat di Utang berjalan.",
    };
  }

  const totalAssets = input.totalAssets ?? 0;
  const totalDebt = input.totalDebt ?? 0;

  if (totalDebt === 0) {
    return {
      id: "solvency",
      title: "Solvabilitas",
      formula,
      recommendation,
      displayValue: "Tidak ada utang",
      amount: totalAssets,
      status: "pass",
      hint: "Tidak ada sisa utang tercatat.",
    };
  }

  const bps = ratioBps(totalAssets, totalDebt);

  if (bps === null) {
    return {
      id: "solvency",
      title: "Solvabilitas",
      formula,
      recommendation,
      displayValue: "—",
      amount: null,
      status: "unavailable",
      hint: "Rasio ini belum bisa dihitung.",
    };
  }

  const status: CheckupStatus =
    bps > 10_000 ? "pass" : bps === 10_000 ? "warn" : "fail";

  return {
    id: "solvency",
    title: "Solvabilitas",
    formula,
    recommendation,
    displayValue: formatBpsPercent(bps),
    amount: totalAssets - totalDebt,
    status,
    hint:
      status === "pass"
        ? "Aset masih lebih besar dari utang."
        : status === "warn"
          ? "Aset sama dengan utang."
          : "Utang lebih besar dari aset.",
  };
}

function emergencyMetric(input: CheckupInput): CheckupMetric {
  const targetMonths =
    input.emergencyTargetMonths ?? DEFAULT_EMERGENCY_TARGET_MONTHS;
  const recommendation = `Minimal ${targetMonths} kali`;
  const monthlyExpense = monthlyExpenseBasis(input.expense, input.saving);

  if (input.emergencyBalance == null) {
    return {
      id: "emergency",
      title: "Kecukupan dana darurat",
      formula: "Saldo dana darurat ÷ pengeluaran per bulan",
      recommendation,
      displayValue: "—",
      amount: null,
      status: "unavailable",
      hint: "Isi saldo dana darurat dulu.",
    };
  }

  const tenths = monthsCoveredTenths(input.emergencyBalance, monthlyExpense);

  if (tenths === null) {
    return {
      id: "emergency",
      title: "Kecukupan dana darurat",
      formula: "Saldo dana darurat ÷ pengeluaran per bulan",
      recommendation,
      displayValue: "—",
      amount: input.emergencyBalance,
      status: "unavailable",
      hint: "Belum ada pengeluaran selain tabungan di bulan ini.",
    };
  }

  const status: CheckupStatus =
    tenths >= targetMonths * 10
      ? "pass"
      : tenths >= EMERGENCY_WARN_MONTHS * 10
        ? "warn"
        : "fail";
  const shortfall = emergencyShortfall(
    input.emergencyBalance,
    monthlyExpense,
    targetMonths,
  );

  return {
    id: "emergency",
    title: "Kecukupan dana darurat",
    formula: "Saldo dana darurat ÷ pengeluaran per bulan",
    recommendation,
    displayValue: formatMonthsCovered(tenths),
    amount: input.emergencyBalance,
    status,
    hint:
      status === "pass"
        ? `Cadangan sudah menutup ${targetMonths} bulan pengeluaran.`
        : `Kurang ${formatRupiah(shortfall)} untuk target ${targetMonths} bulan.`,
  };
}

export function evaluateCheckup(input: CheckupInput): CheckupMetric[] {
  return [
    cashflowMetric(input.income, input.expense),
    ratioMetric({
      id: "installment",
      title: "Cicilan terhadap pendapatan",
      formula: "Cicilan ÷ pemasukan",
      recommendation: "Di bawah 30%",
      numerator: input.installment,
      income: input.income,
      statusFor: (bps) =>
        bps < CHECKUP_THRESHOLDS.installmentMaxBps ? "pass" : "fail",
      hintFor: (_bps, status) =>
        status === "pass"
          ? "Cicilan masih dalam batas aman."
          : "Cicilan sudah mencapai atau melewati 30% pemasukan.",
    }),
    ratioMetric({
      id: "investment",
      title: "Tabungan terhadap pendapatan",
      formula: "Tabungan ÷ pemasukan",
      recommendation: "10%–20%",
      numerator: input.saving,
      income: input.income,
      statusFor: (bps) => {
        if (bps < CHECKUP_THRESHOLDS.investmentMinBps) return "fail";
        if (bps > CHECKUP_THRESHOLDS.investmentMaxBps) return "warn";
        return "pass";
      },
      hintFor: (_bps, status) => {
        if (status === "fail") return "Tabungan bulan ini masih di bawah 10%.";
        if (status === "warn") {
          return "Tabungan di atas 20%. Bagus jika tagihan dan dana darurat sudah aman.";
        }
        return "Tabungan berada di pita 10%–20%.";
      },
    }),
    ratioMetric({
      id: "living",
      title: "Biaya hidup terhadap pendapatan",
      formula: "Kebutuhan ÷ pemasukan",
      recommendation: "Di bawah 60%",
      numerator: input.living,
      income: input.income,
      statusFor: (bps) =>
        bps < CHECKUP_THRESHOLDS.livingMaxBps ? "pass" : "fail",
      hintFor: (_bps, status) =>
        status === "pass"
          ? "Biaya kebutuhan masih di bawah 60%."
          : "Biaya kebutuhan sudah mencapai atau melewati 60% pemasukan.",
    }),
    emergencyMetric(input),
    solvencyMetric(input),
  ];
}
