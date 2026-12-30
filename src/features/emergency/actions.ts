"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { emergencyFundInputSchema } from "@/lib/validations/emergency";

export type EmergencyActionState = {
  error: string | null;
  ok: boolean;
};

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Data tidak valid.";
}

export async function saveEmergencyFundAction(
  _prev: EmergencyActionState,
  formData: FormData,
): Promise<EmergencyActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const parsed = emergencyFundInputSchema.safeParse({
    balance: readField(formData, "balance"),
    targetMonths: readField(formData, "targetMonths"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("emergency_funds").upsert(
    {
      household_id: membership.household_id,
      balance: parsed.data.balance,
      target_months: parsed.data.targetMonths,
      updated_by: userId,
    },
    { onConflict: "household_id" },
  );

  if (error) {
    return { error: "Tidak bisa menyimpan dana darurat. Coba lagi.", ok: false };
  }

  revalidatePath("/", "layout");
  refresh();
  return { error: null, ok: true };
}
