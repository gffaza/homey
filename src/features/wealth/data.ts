import { requireHouseholdMembership } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_WEALTH_SETTINGS,
  evaluateWealth,
  isAssetKind,
  type WealthPosition,
  type WealthSettings,
} from "@/lib/wealth";

import { getRunningDebts } from "@/features/debts/data";
import { getEmergencyFund } from "@/features/emergency/data";
import { sumAssetsByKind, sumDebtsByTenor } from "@/features/wealth/totals";
import type { AssetAccount, WealthSnapshot } from "@/features/wealth/types";

function asAmount(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export async function getAssetAccounts(): Promise<AssetAccount[]> {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("asset_accounts")
    .select("id, name, kind, balance, is_active")
    .eq("household_id", membership.household_id)
    .order("is_active", { ascending: false })
    .order("kind")
    .order("name");

  if (error) {
    throw new Error("Tidak bisa memuat akun aset.");
  }

  return (data ?? []).flatMap((row) => {
    if (!isAssetKind(row.kind)) {
      return [];
    }

    return [
      {
        id: row.id,
        name: row.name,
        kind: row.kind,
        balance: asAmount(row.balance),
        isActive: row.is_active,
      },
    ];
  });
}

export async function getWealthSettings(): Promise<WealthSettings> {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wealth_settings")
    .select("include_fixed_assets, snapshot_day")
    .eq("household_id", membership.household_id)
    .maybeSingle();

  if (error) {
    throw new Error("Tidak bisa memuat pengaturan kekayaan.");
  }

  if (!data) {
    return { ...DEFAULT_WEALTH_SETTINGS };
  }

  return {
    includeFixedAssets: data.include_fixed_assets,
    snapshotDay: data.snapshot_day,
  };
}

export async function getWealthSnapshots(): Promise<WealthSnapshot[]> {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wealth_snapshots")
    .select(
      "month, cash_assets, invest_assets, fixed_assets, short_debt, long_debt, include_fixed_assets, total_assets, total_debt, net_worth, taken_on",
    )
    .eq("household_id", membership.household_id)
    .order("month", { ascending: false });

  if (error) {
    throw new Error("Tidak bisa memuat snapshot kekayaan.");
  }

  return (data ?? []).map((row) => ({
    month: row.month,
    cashAssets: asAmount(row.cash_assets),
    investAssets: asAmount(row.invest_assets),
    fixedAssets: asAmount(row.fixed_assets),
    shortDebt: asAmount(row.short_debt),
    longDebt: asAmount(row.long_debt),
    includeFixedAssets: row.include_fixed_assets,
    totalAssets: asAmount(row.total_assets),
    totalDebt: asAmount(row.total_debt),
    netWorth: asAmount(row.net_worth),
    takenOn: row.taken_on,
  }));
}

export async function getWealthPosition(): Promise<WealthPosition> {
  const overview = await getWealthOverview();
  return overview.position;
}

export async function getWealthOverview() {
  const [accounts, settings, snapshots, fund, debts] = await Promise.all([
    getAssetAccounts(),
    getWealthSettings(),
    getWealthSnapshots(),
    getEmergencyFund(),
    getRunningDebts(),
  ]);

  return {
    accounts,
    settings,
    snapshots,
    emergencyBalance: fund?.balance ?? null,
    position: evaluateWealth({
      cashAccounts: sumAssetsByKind(accounts, "cash"),
      emergencyBalance: fund?.balance ?? null,
      investAssets: sumAssetsByKind(accounts, "investment"),
      fixedAssets: sumAssetsByKind(accounts, "fixed"),
      shortDebt: sumDebtsByTenor(debts, "short"),
      longDebt: sumDebtsByTenor(debts, "long"),
      includeFixedAssets: settings.includeFixedAssets,
      hasAssetAccounts: accounts.some((account) => account.isActive),
    }),
  };
}
