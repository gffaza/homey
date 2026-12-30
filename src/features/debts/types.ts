import type { DebtTenor } from "@/lib/wealth";

export type RunningDebt = {
  id: string;
  name: string;
  remainingAmount: number;
  monthlyInstallment: number | null;
  tenor: DebtTenor;
  isActive: boolean;
};

export type DebtDraft = {
  id?: string;
  name: string;
  remainingAmount: number;
  monthlyInstallment: number | null;
  tenor: DebtTenor;
  isActive: boolean;
};
