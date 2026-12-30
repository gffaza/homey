import { monthRange } from "@/lib/dates";

export const ASSET_KINDS = ["cash", "investment", "fixed"] as const;
export const DEBT_TENORS = ["short", "long"] as const;

export type AssetKind = (typeof ASSET_KINDS)[number];
export type DebtTenor = (typeof DEBT_TENORS)[number];

export const DEFAULT_WEALTH_SETTINGS = {
  includeFixedAssets: true,
  snapshotDay: 0,
} as const;

export type WealthSettings = {
  includeFixedAssets: boolean;
  snapshotDay: number;
};

export type WealthPosition = {
  cashAssets: number;
  investAssets: number;
  fixedAssets: number;
  shortDebt: number;
  longDebt: number;
  includeFixedAssets: boolean;
  totalAssets: number;
  totalDebt: number;
  netWorth: number;
  hasAssetRecords: boolean;
};

const ASSET_KIND_LABELS: Record<AssetKind, string> = {
  cash: "Kas",
  investment: "Investasi",
  fixed: "Aset tetap",
};

const DEBT_TENOR_LABELS: Record<DebtTenor, string> = {
  short: "Pendek",
  long: "Panjang",
};

export function assetKindLabel(kind: AssetKind) {
  return ASSET_KIND_LABELS[kind];
}

export function debtTenorLabel(tenor: DebtTenor) {
  return DEBT_TENOR_LABELS[tenor];
}

export function isAssetKind(value: string): value is AssetKind {
  return (ASSET_KINDS as readonly string[]).includes(value);
}

export function isDebtTenor(value: string): value is DebtTenor {
  return (DEBT_TENORS as readonly string[]).includes(value);
}

export function snapshotDateForMonth(month: string, snapshotDay: number) {
  const lastDay = monthRange(month).end;
  if (snapshotDay <= 0) {
    return lastDay;
  }

  const lastDayNumber = Number(lastDay.slice(8));
  const day = Math.min(snapshotDay, lastDayNumber);
  return `${month}-${String(day).padStart(2, "0")}`;
}

export function evaluateWealth(input: {
  cashAccounts: number;
  emergencyBalance: number | null;
  investAssets: number;
  fixedAssets: number;
  shortDebt: number;
  longDebt: number;
  includeFixedAssets: boolean;
  hasAssetAccounts: boolean;
}): WealthPosition {
  const cashAssets = input.cashAccounts + (input.emergencyBalance ?? 0);
  const totalAssets =
    cashAssets +
    input.investAssets +
    (input.includeFixedAssets ? input.fixedAssets : 0);
  const totalDebt = input.shortDebt + input.longDebt;

  return {
    cashAssets,
    investAssets: input.investAssets,
    fixedAssets: input.fixedAssets,
    shortDebt: input.shortDebt,
    longDebt: input.longDebt,
    includeFixedAssets: input.includeFixedAssets,
    totalAssets,
    totalDebt,
    netWorth: totalAssets - totalDebt,
    hasAssetRecords: input.hasAssetAccounts || input.emergencyBalance !== null,
  };
}

export function netWorthGrowthBps(current: number, previous: number | null) {
  if (previous === null || previous === 0) {
    return null;
  }

  return Math.trunc(((current - previous) * 10_000) / previous);
}

export function formatSignedBpsPercent(bps: number) {
  const percent = Math.trunc(bps / 100);
  return `${percent}%`;
}

export function sumActiveBalances(
  rows: { balance: number; isActive: boolean }[],
) {
  return rows
    .filter((row) => row.isActive)
    .reduce((sum, row) => sum + row.balance, 0);
}
