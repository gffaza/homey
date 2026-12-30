import { requireHouseholdMembership } from "@/lib/auth/session";
import { monthRange } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

import type {
  CategoryOption,
  TransactionListItem,
  TransactionType,
} from "@/features/transactions/types";

function asAmount(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export async function getHouseholdCategories() {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, type, bucket, is_active, sort_order")
    .eq("household_id", membership.household_id)
    .order("sort_order");

  return (data ?? []) as CategoryOption[];
}

export async function getLastCategoryIds() {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();

  const [{ data: lastExpense }, { data: lastIncome }] = await Promise.all([
    supabase
      .from("transactions")
      .select("category_id")
      .eq("household_id", membership.household_id)
      .eq("type", "expense")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("transactions")
      .select("category_id")
      .eq("household_id", membership.household_id)
      .eq("type", "income")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    expense: lastExpense?.category_id ?? null,
    income: lastIncome?.category_id ?? null,
  };
}

export async function getTransactionsForMonth(options: {
  month: string;
  type?: TransactionType | "all";
  categoryId?: string | "all";
}) {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { start, end } = monthRange(options.month);

  let query = supabase
    .from("transactions")
    .select("id, type, amount, date, note, category_id, categories(name)")
    .eq("household_id", membership.household_id)
    .gte("date", start)
    .lte("date", end)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (options.type && options.type !== "all") {
    query = query.eq("type", options.type);
  }

  if (options.categoryId && options.categoryId !== "all") {
    query = query.eq("category_id", options.categoryId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error("Tidak bisa memuat transaksi.");
  }

  return (data ?? []).map((row) => {
    const category = row.categories as { name: string } | { name: string }[] | null;
    const categoryName = Array.isArray(category)
      ? (category[0]?.name ?? "Kategori")
      : (category?.name ?? "Kategori");

    return {
      id: row.id,
      type: row.type,
      amount: asAmount(row.amount),
      date: row.date,
      note: row.note,
      categoryId: row.category_id,
      categoryName,
    } satisfies TransactionListItem;
  });
}
