import {
  addCalendarDays,
  billDueStatus,
  billDueStatusLabel,
} from "@/lib/bill-dates";
import { requireHouseholdMembership } from "@/lib/auth/session";
import { monthRange } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

import type {
  BillCategoryOption,
  PaidBillItem,
  RecurringBillItem,
} from "@/features/bills/types";

function asAmount(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

function categoryName(
  category: { name: string } | { name: string }[] | null,
) {
  if (Array.isArray(category)) {
    return category[0]?.name ?? "Kategori";
  }

  return category?.name ?? "Kategori";
}

export async function getExpenseCategories() {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id, name, is_active, sort_order")
    .eq("household_id", membership.household_id)
    .eq("type", "expense")
    .order("sort_order");

  return (data ?? []) as BillCategoryOption[];
}

export async function getBillsForMonth(month: string, today: string) {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { start, end } = monthRange(month);
  const visibleUntil = end > addCalendarDays(today, 7) ? end : addCalendarDays(today, 7);

  const [{ data: bills, error: billsError }, { data: payments, error: paymentsError }] =
    await Promise.all([
      supabase
        .from("recurring_bills")
        .select(
          "id, name, amount, category_id, due_day, next_due_date, active, categories(name)",
        )
        .eq("household_id", membership.household_id)
        .order("next_due_date")
        .order("name"),
      supabase
        .from("recurring_bill_payments")
        .select("id, bill_id, due_date, paid_on, amount, recurring_bills(name)")
        .eq("household_id", membership.household_id)
        .gte("paid_on", start)
        .lte("paid_on", end)
        .order("paid_on", { ascending: false }),
    ]);

  if (billsError || paymentsError) {
    throw new Error("Tidak bisa memuat tagihan.");
  }

  const unpaid: RecurringBillItem[] = [];
  const inactive: RecurringBillItem[] = [];

  for (const row of bills ?? []) {
    const item: RecurringBillItem = {
      id: row.id,
      name: row.name,
      amount: asAmount(row.amount),
      categoryId: row.category_id,
      categoryName: categoryName(
        row.categories as { name: string } | { name: string }[] | null,
      ),
      dueDay: row.due_day,
      nextDueDate: row.next_due_date,
      active: row.active,
      status: row.active ? billDueStatus(row.next_due_date, today) : null,
      statusLabel: row.active
        ? billDueStatusLabel(row.next_due_date, today)
        : null,
    };

    if (!row.active) {
      inactive.push(item);
      continue;
    }

    if (row.next_due_date <= visibleUntil) {
      unpaid.push(item);
    }
  }

  const paid: PaidBillItem[] = (payments ?? []).map((row) => {
    const bill = row.recurring_bills as { name: string } | { name: string }[] | null;
    const name = Array.isArray(bill) ? (bill[0]?.name ?? "Tagihan") : (bill?.name ?? "Tagihan");

    return {
      id: row.id,
      billId: row.bill_id,
      name,
      amount: asAmount(row.amount),
      dueDate: row.due_date,
      paidOn: row.paid_on,
    };
  });

  return { unpaid, paid, inactive };
}
