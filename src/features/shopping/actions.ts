"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  shoppingIdSchema,
  shoppingInputSchema,
} from "@/lib/validations/shopping";

export type ShoppingActionState = {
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

function revalidateShopping() {
  revalidatePath("/", "layout");
  refresh();
}

export async function addShoppingItemAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const parsed = shoppingInputSchema.safeParse({
    name: readField(formData, "name"),
    quantity: readField(formData, "quantity"),
    note: readField(formData, "note"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("shopping_items").insert({
    household_id: membership.household_id,
    name: parsed.data.name,
    quantity: parsed.data.quantity,
    note: parsed.data.note,
    created_by: userId,
  });

  if (error) {
    return { error: "Tidak bisa menambah barang. Coba lagi.", ok: false };
  }

  revalidateShopping();
  return { error: null, ok: true };
}

export async function toggleShoppingItemAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = shoppingIdSchema.safeParse(readField(formData, "id"));
  const isPurchased = readField(formData, "isPurchased") === "true";

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("shopping_items")
    .update({ is_purchased: isPurchased })
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa memperbarui barang. Coba lagi.", ok: false };
  }

  revalidateShopping();
  return { error: null, ok: true };
}

export async function deleteShoppingItemAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = shoppingIdSchema.safeParse(readField(formData, "id"));

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("shopping_items")
    .delete()
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa menghapus barang. Coba lagi.", ok: false };
  }

  revalidateShopping();
  return { error: null, ok: true };
}

export async function clearPurchasedShoppingItemsAction(
  prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  void prev;
  void formData;
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { error } = await supabase
    .from("shopping_items")
    .delete()
    .eq("household_id", membership.household_id)
    .eq("is_purchased", true);

  if (error) {
    return {
      error: "Tidak bisa menghapus barang yang sudah dibeli. Coba lagi.",
      ok: false,
    };
  }

  revalidateShopping();
  return { error: null, ok: true };
}
