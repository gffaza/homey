import type { AssetAccount } from "@/features/wealth/types";
import type { RunningDebt } from "@/features/debts/types";
import type { AssetKind, DebtTenor } from "@/lib/wealth";
import { sumActiveBalances } from "@/lib/wealth";

export function sumAssetsByKind(accounts: AssetAccount[], kind: AssetKind) {
  return sumActiveBalances(accounts.filter((account) => account.kind === kind));
}

export function sumDebtsByTenor(debts: RunningDebt[], tenor: DebtTenor) {
  return debts
    .filter((debt) => debt.isActive && debt.tenor === tenor)
    .reduce((sum, debt) => sum + debt.remainingAmount, 0);
}
