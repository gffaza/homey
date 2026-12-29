"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { toIndonesianDbError } from "@/lib/auth/errors";
import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { todayInJakarta } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import {
  billIdSchema,
  billInputSchema,
  payBillSchema,
} from "@/lib/validations/bill";

export type BillActionState = {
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

function revalidateBills() {
  revalidatePath("/", "layout");
  refresh();
}

async function assertExpenseCategory(householdId: string, categoryId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, type")
    .eq("id", categoryId)
    .eq("household_id", householdId)
    .maybeSingle();

  if (!data) {
    return "Kategori tidak ditemukan.";
  }

  if (data.type !== "expense") {
    return "Tagihan rutin harus memakai kategori pengeluaran.";
  }

  return null;
}

export async function saveBillAction(
  _prev: BillActionState,
  formData: FormData,
): Promise<BillActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const idValue = readField(formData, "id");
  const parsed = billInputSchema.safeParse({
    name: readField(formData, "name"),
    amount: readField(formData, "amount"),
    categoryId: readField(formData, "categoryId"),
    dueDay: readField(formData, "dueDay"),
    nextDueDate: readField(formData, "nextDueDate"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const categoryError = await assertExpenseCategory(
    membership.household_id,
    parsed.data.categoryId,
  );

  if (categoryError) {
    return { error: categoryError, ok: false };
  }

  const supabase = await createClient();

  if (idValue) {
    const idParsed = billIdSchema.safeParse(idValue);

    if (!idParsed.success) {
      return { error: firstIssue(idParsed.error), ok: false };
    }

    const { error } = await supabase
      .from("recurring_bills")
      .update({
        name: parsed.data.name,
        amount: parsed.data.amount,
        category_id: parsed.data.categoryId,
        due_day: parsed.data.dueDay,
        next_due_date: parsed.data.nextDueDate,
        frequency: "monthly",
      })
      .eq("id", idParsed.data)
      .eq("household_id", membership.household_id);

    if (error) {
      return { error: "Tidak bisa menyimpan tagihan. Coba lagi.", ok: false };
    }
  } else {
    const { error } = await supabase.from("recurring_bills").insert({
      household_id: membership.household_id,
      name: parsed.data.name,
      amount: parsed.data.amount,
      category_id: parsed.data.categoryId,
      due_day: parsed.data.dueDay,
      next_due_date: parsed.data.nextDueDate,
      frequency: "monthly",
      created_by: userId,
    });

    if (error) {
      return { error: "Tidak bisa menyimpan tagihan. Coba lagi.", ok: false };
    }
  }

  revalidateBills();
  return { error: null, ok: true };
}

export async function setBillActiveAction(
  _prev: BillActionState,
  formData: FormData,
): Promise<BillActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = billIdSchema.safeParse(readField(formData, "id"));
  const active = readField(formData, "active") === "true";

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("recurring_bills")
    .update({ active })
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa mengubah status tagihan. Coba lagi.", ok: false };
  }

  revalidateBills();
  return { error: null, ok: true };
}

export async function payBillAction(
  _prev: BillActionState,
  formData: FormData,
): Promise<BillActionState> {
  await requireHouseholdMembership();
  const parsed = payBillSchema.safeParse({
    id: readField(formData, "id"),
    expectedDueDate: readField(formData, "expectedDueDate"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("pay_recurring_bill", {
    bill_id: parsed.data.id,
    expected_due_date: parsed.data.expectedDueDate,
    paid_on: todayInJakarta(),
  });

  if (error) {
    return { error: toIndonesianDbError(error.message), ok: false };
  }

  const status =
    data && typeof data === "object" && "status" in data
      ? String(data.status)
      : "";

  if (status !== "paid" && status !== "already_paid") {
    return { error: "Tidak bisa menandai tagihan lunas. Coba lagi.", ok: false };
  }

  revalidateBills();
  return { error: null, ok: true };
}
