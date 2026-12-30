import type { AssetKind, DebtTenor } from "@/lib/wealth";

export type AssetAccount = {
  id: string;
  name: string;
  kind: AssetKind;
  balance: number;
  isActive: boolean;
};

export type AssetDraft = {
  id?: string;
  name: string;
  kind: AssetKind;
  balance: number;
  isActive: boolean;
};

export type WealthSnapshot = {
  month: string;
  cashAssets: number;
  investAssets: number;
  fixedAssets: number;
  shortDebt: number;
  longDebt: number;
  includeFixedAssets: boolean;
  totalAssets: number;
  totalDebt: number;
  netWorth: number;
  takenOn: string;
};

export type { DebtTenor };
