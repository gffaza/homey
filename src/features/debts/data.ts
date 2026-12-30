import { requireHouseholdMembership } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import type { RunningDebt } from "@/features/debts/types";
import { isDebtTenor } from "@/lib/wealth";

export {
  plannedInstallmentTotal,
  remainingDebtTotal,
} from "@/features/debts/totals";

function asAmount(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export async function getRunningDebts(): Promise<RunningDebt[]> {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("running_debts")
    .select("id, name, remaining_amount, monthly_installment, tenor, is_active")
    .eq("household_id", membership.household_id)
    .order("is_active", { ascending: false })
    .order("name");

  if (error) {
    throw new Error("Tidak bisa memuat utang berjalan.");
  }

  return (data ?? []).flatMap((row) => {
    if (!isDebtTenor(row.tenor)) {
      return [];
    }

    return [
      {
        id: row.id,
        name: row.name,
        remainingAmount: asAmount(row.remaining_amount),
        monthlyInstallment:
          row.monthly_installment === null
            ? null
            : asAmount(row.monthly_installment),
        tenor: row.tenor,
        isActive: row.is_active,
      },
    ];
  });
}
