import { addCalendarDays, billDueStatusLabel } from "@/lib/bill-dates";
import { requireHouseholdMembership } from "@/lib/auth/session";
import { monthRange } from "@/lib/dates";
import {
  isoToJakartaTime,
  repeatLabel,
  type ReminderRepeat,
} from "@/lib/reminder-dates";
import { bucketLabel } from "@/lib/buckets";
import { createClient } from "@/lib/supabase/server";
import {
  exportRowSchema,
  monthlySummarySchema,
} from "@/lib/validations/dashboard";

import type {
  DashboardBill,
  DashboardReminder,
  ExportTransactionRow,
  MonthlySummary,
} from "@/features/dashboard/types";

function asAmount(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export async function getMonthlySummary(month: string): Promise<MonthlySummary> {
  await requireHouseholdMembership();
  const supabase = await createClient();
  const { start, end } = monthRange(month);
  const { data, error } = await supabase.rpc("monthly_finance_summary", {
    p_start: start,
    p_end: end,
  });

  if (error) {
    throw new Error("Tidak bisa memuat ringkasan bulan ini.");
  }

  const parsed = monthlySummarySchema.safeParse(data);

  if (!parsed.success) {
    throw new Error("Ringkasan bulan ini tidak valid.");
  }

  return parsed.data;
}

export async function getBillsDueWithinDays(today: string, days: number) {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const until = addCalendarDays(today, days);
  const { data, error } = await supabase
    .from("recurring_bills")
    .select("id, name, amount, next_due_date")
    .eq("household_id", membership.household_id)
    .eq("active", true)
    .lte("next_due_date", until)
    .order("next_due_date");

  if (error) {
    throw new Error("Tidak bisa memuat tagihan.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    amount: asAmount(row.amount),
    nextDueDate: row.next_due_date,
    statusLabel: billDueStatusLabel(row.next_due_date, today),
  })) satisfies DashboardBill[];
}

export async function getUnpaidBillsForMonth(month: string, today: string) {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { start, end } = monthRange(month);
  const { data, error } = await supabase
    .from("recurring_bills")
    .select("id, name, amount, next_due_date")
    .eq("household_id", membership.household_id)
    .eq("active", true)
    .gte("next_due_date", start)
    .lte("next_due_date", end)
    .order("next_due_date");

  if (error) {
    throw new Error("Tidak bisa memuat tagihan.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    amount: asAmount(row.amount),
    nextDueDate: row.next_due_date,
    statusLabel: billDueStatusLabel(row.next_due_date, today),
  })) satisfies DashboardBill[];
}

export async function getTodayReminders(today: string) {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const start = `${today}T00:00:00+07:00`;
  const end = `${addCalendarDays(today, 1)}T00:00:00+07:00`;
  const { data, error } = await supabase
    .from("reminders")
    .select("id, title, due_at, repeat")
    .eq("household_id", membership.household_id)
    .is("done_at", null)
    .gte("due_at", start)
    .lt("due_at", end)
    .order("due_at");

  if (error) {
    throw new Error("Tidak bisa memuat pengingat.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    time: isoToJakartaTime(row.due_at),
    repeatLabel: repeatLabel(row.repeat as ReminderRepeat),
  })) satisfies DashboardReminder[];
}

export async function getMonthExportRows(month: string) {
  await requireHouseholdMembership();
  const supabase = await createClient();
  const { start, end } = monthRange(month);
  const { data, error } = await supabase.rpc("month_transaction_export", {
    p_start: start,
    p_end: end,
  });

  if (error) {
    throw new Error("Tidak bisa menyiapkan export.");
  }

  const parsed = exportRowSchema.array().safeParse(data ?? []);

  if (!parsed.success) {
    throw new Error("Data export tidak valid.");
  }

  return parsed.data.map((row) => ({
    date: row.occurred_on,
    typeLabel: row.kind === "income" ? "Pemasukan" : "Pengeluaran",
    categoryName: row.category_name,
    bucketLabel: bucketLabel(row.bucket),
    amount: row.amount,
    note: row.note ?? "",
    recordedBy: row.recorded_by,
  })) satisfies ExportTransactionRow[];
}
