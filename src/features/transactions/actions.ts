"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  transactionIdSchema,
  transactionInputSchema,
} from "@/lib/validations/transaction";

export type TransactionActionState = {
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

async function assertCategoryMatches(options: {
  householdId: string;
  categoryId: string;
  type: "income" | "expense";
}) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, type, is_active")
    .eq("id", options.categoryId)
    .eq("household_id", options.householdId)
    .maybeSingle();

  if (!data) {
    return "Kategori tidak ditemukan.";
  }

  if (data.type !== options.type) {
    return "Kategori tidak sesuai dengan jenis transaksi.";
  }

  return null;
}

function revalidateTransactions() {
  revalidatePath("/", "layout");
  refresh();
}

export async function saveTransactionAction(
  _prev: TransactionActionState,
  formData: FormData,
): Promise<TransactionActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const idValue = readField(formData, "id");
  const parsed = transactionInputSchema.safeParse({
    type: readField(formData, "type"),
    amount: readField(formData, "amount"),
    categoryId: readField(formData, "categoryId"),
    date: readField(formData, "date"),
    note: readField(formData, "note"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const categoryError = await assertCategoryMatches({
    householdId: membership.household_id,
    categoryId: parsed.data.categoryId,
    type: parsed.data.type,
  });

  if (categoryError) {
    return { error: categoryError, ok: false };
  }

  const supabase = await createClient();

  if (idValue) {
    const idParsed = transactionIdSchema.safeParse(idValue);

    if (!idParsed.success) {
      return { error: firstIssue(idParsed.error), ok: false };
    }

    const { error } = await supabase
      .from("transactions")
      .update({
        type: parsed.data.type,
        amount: parsed.data.amount,
        category_id: parsed.data.categoryId,
        date: parsed.data.date,
        note: parsed.data.note,
      })
      .eq("id", idParsed.data)
      .eq("household_id", membership.household_id);

    if (error) {
      return { error: "Tidak bisa menyimpan transaksi. Coba lagi.", ok: false };
    }
  } else {
    const { error } = await supabase.from("transactions").insert({
      household_id: membership.household_id,
      type: parsed.data.type,
      amount: parsed.data.amount,
      category_id: parsed.data.categoryId,
      date: parsed.data.date,
      note: parsed.data.note,
      created_by: userId,
    });

    if (error) {
      return { error: "Tidak bisa menyimpan transaksi. Coba lagi.", ok: false };
    }
  }

  revalidateTransactions();
  return { error: null, ok: true };
}

export async function deleteTransactionAction(
  _prev: TransactionActionState,
  formData: FormData,
): Promise<TransactionActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = transactionIdSchema.safeParse(readField(formData, "id"));

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("transactions")
    .delete()
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa menghapus transaksi. Coba lagi.", ok: false };
  }

  revalidateTransactions();
  return { error: null, ok: true };
}
