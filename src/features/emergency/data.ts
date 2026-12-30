import { requireHouseholdMembership } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import type { EmergencyFund } from "@/features/emergency/types";

function asAmount(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export async function getEmergencyFund(): Promise<EmergencyFund | null> {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("emergency_funds")
    .select("balance, target_months")
    .eq("household_id", membership.household_id)
    .maybeSingle();

  if (error) {
    throw new Error("Tidak bisa memuat dana darurat.");
  }

  if (!data) {
    return null;
  }

  return {
    balance: asAmount(data.balance),
    targetMonths: data.target_months,
  };
}
