import { requireHouseholdMembership } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

import type { ShoppingItem } from "@/features/shopping/types";

export async function getShoppingItems() {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("shopping_items")
    .select("id, name, quantity, note, is_purchased")
    .eq("household_id", membership.household_id)
    .order("is_purchased")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Tidak bisa memuat daftar belanja.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    quantity: row.quantity,
    note: row.note,
    isPurchased: row.is_purchased,
  })) satisfies ShoppingItem[];
}
