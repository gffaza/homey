import type { RunningDebt } from "@/features/debts/types";

export function remainingDebtTotal(debts: RunningDebt[]) {
  return debts
    .filter((debt) => debt.isActive)
    .reduce((sum, debt) => sum + debt.remainingAmount, 0);
}

export function plannedInstallmentTotal(debts: RunningDebt[]) {
  return debts
    .filter((debt) => debt.isActive)
    .reduce((sum, debt) => sum + (debt.monthlyInstallment ?? 0), 0);
}
