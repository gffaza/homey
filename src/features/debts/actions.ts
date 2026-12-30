"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { debtIdSchema, debtInputSchema } from "@/lib/validations/debt";

export type DebtActionState = {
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

function revalidateDebts() {
  revalidatePath("/", "layout");
  refresh();
}

export async function saveDebtAction(
  _prev: DebtActionState,
  formData: FormData,
): Promise<DebtActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const idValue = readField(formData, "id");
  const parsed = debtInputSchema.safeParse({
    name: readField(formData, "name"),
    remainingAmount: readField(formData, "remainingAmount"),
    monthlyInstallment: readField(formData, "monthlyInstallment"),
    tenor: readField(formData, "tenor"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();

  if (idValue) {
    const idParsed = debtIdSchema.safeParse(idValue);

    if (!idParsed.success) {
      return { error: firstIssue(idParsed.error), ok: false };
    }

    const { error } = await supabase
      .from("running_debts")
      .update({
        name: parsed.data.name,
        remaining_amount: parsed.data.remainingAmount,
        monthly_installment: parsed.data.monthlyInstallment,
        tenor: parsed.data.tenor,
      })
      .eq("id", idParsed.data)
      .eq("household_id", membership.household_id);

    if (error) {
      return { error: "Tidak bisa menyimpan utang. Coba lagi.", ok: false };
    }
  } else {
    const { error } = await supabase.from("running_debts").insert({
      household_id: membership.household_id,
      name: parsed.data.name,
      remaining_amount: parsed.data.remainingAmount,
      monthly_installment: parsed.data.monthlyInstallment,
      tenor: parsed.data.tenor,
      created_by: userId,
    });

    if (error) {
      return { error: "Tidak bisa menambah utang. Coba lagi.", ok: false };
    }
  }

  revalidateDebts();
  return { error: null, ok: true };
}

export async function setDebtActiveAction(
  _prev: DebtActionState,
  formData: FormData,
): Promise<DebtActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = debtIdSchema.safeParse(readField(formData, "id"));
  const active = readField(formData, "active") === "true";

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("running_debts")
    .update({ is_active: active })
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa mengubah status utang. Coba lagi.", ok: false };
  }

  revalidateDebts();
  return { error: null, ok: true };
}
