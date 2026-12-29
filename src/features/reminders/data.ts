import { addCalendarDays, billDueStatusLabel } from "@/lib/bill-dates";
import { requireHouseholdMembership } from "@/lib/auth/session";
import {
  isoToJakartaDate,
  isoToJakartaTime,
  reminderBucket,
  type ReminderRepeat,
} from "@/lib/reminder-dates";
import { createClient } from "@/lib/supabase/server";

import type { ReminderBillItem, ReminderItem } from "@/features/reminders/types";

function asAmount(value: number | string) {
  return typeof value === "number" ? value : Number(value);
}

export async function getReminders(today: string) {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reminders")
    .select(
      "id, title, due_at, repeat, repeat_day, repeat_month, done_at",
    )
    .eq("household_id", membership.household_id)
    .order("due_at");

  if (error) {
    throw new Error("Tidak bisa memuat pengingat.");
  }

  return (data ?? []).map((row) => {
    const date = isoToJakartaDate(row.due_at);
    const time = isoToJakartaTime(row.due_at);

    return {
      id: row.id,
      title: row.title,
      dueAt: row.due_at,
      date,
      time,
      repeat: row.repeat as ReminderRepeat,
      repeatDay: row.repeat_day,
      repeatMonth: row.repeat_month,
      doneAt: row.done_at,
      bucket: reminderBucket(row.due_at, today, row.done_at),
    } satisfies ReminderItem;
  });
}

export async function getUpcomingBillsForReminders(today: string) {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const until = addCalendarDays(today, 7);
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
  })) satisfies ReminderBillItem[];
}
