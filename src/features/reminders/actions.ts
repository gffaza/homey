"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { parseIsoDate } from "@/lib/bill-dates";
import {
  isoToJakartaDate,
  isoToJakartaTime,
  jakartaDateTimeToIso,
  nextReminderOccurrence,
  normalizeTime,
  type ReminderRepeat,
} from "@/lib/reminder-dates";
import { createClient } from "@/lib/supabase/server";
import {
  reminderIdSchema,
  reminderInputSchema,
} from "@/lib/validations/reminder";

export type ReminderActionState = {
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

function revalidateReminders() {
  revalidatePath("/", "layout");
  refresh();
}

export async function saveReminderAction(
  _prev: ReminderActionState,
  formData: FormData,
): Promise<ReminderActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const idValue = readField(formData, "id");
  const parsed = reminderInputSchema.safeParse({
    title: readField(formData, "title"),
    date: readField(formData, "date"),
    time: normalizeTime(readField(formData, "time")),
    repeat: readField(formData, "repeat") || "none",
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const { day, month } = parseIsoDate(parsed.data.date);
  const payload = {
    title: parsed.data.title,
    due_at: jakartaDateTimeToIso(parsed.data.date, parsed.data.time),
    repeat: parsed.data.repeat,
    repeat_day: day,
    repeat_month: month,
    done_at: null,
  };

  const supabase = await createClient();

  if (idValue) {
    const idParsed = reminderIdSchema.safeParse(idValue);

    if (!idParsed.success) {
      return { error: firstIssue(idParsed.error), ok: false };
    }

    const { error } = await supabase
      .from("reminders")
      .update(payload)
      .eq("id", idParsed.data)
      .eq("household_id", membership.household_id);

    if (error) {
      return { error: "Tidak bisa menyimpan pengingat. Coba lagi.", ok: false };
    }
  } else {
    const { error } = await supabase.from("reminders").insert({
      ...payload,
      household_id: membership.household_id,
      created_by: userId,
    });

    if (error) {
      return { error: "Tidak bisa menyimpan pengingat. Coba lagi.", ok: false };
    }
  }

  revalidateReminders();
  return { error: null, ok: true };
}

export async function completeReminderAction(
  _prev: ReminderActionState,
  formData: FormData,
): Promise<ReminderActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = reminderIdSchema.safeParse(readField(formData, "id"));

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { data: reminder } = await supabase
    .from("reminders")
    .select("id, due_at, repeat, repeat_day, repeat_month, done_at")
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id)
    .maybeSingle();

  if (!reminder) {
    return { error: "Pengingat tidak ditemukan.", ok: false };
  }

  if (reminder.done_at) {
    return { error: null, ok: true };
  }

  const repeat = reminder.repeat as ReminderRepeat;

  if (repeat === "none") {
    const { error } = await supabase
      .from("reminders")
      .update({ done_at: new Date().toISOString() })
      .eq("id", reminder.id)
      .eq("household_id", membership.household_id);

    if (error) {
      return { error: "Tidak bisa menandai selesai. Coba lagi.", ok: false };
    }
  } else {
    const next = nextReminderOccurrence(
      isoToJakartaDate(reminder.due_at),
      isoToJakartaTime(reminder.due_at),
      repeat,
      reminder.repeat_day,
      reminder.repeat_month,
    );
    const { error } = await supabase
      .from("reminders")
      .update({
        due_at: jakartaDateTimeToIso(next.date, next.time),
        done_at: null,
      })
      .eq("id", reminder.id)
      .eq("household_id", membership.household_id);

    if (error) {
      return { error: "Tidak bisa menandai selesai. Coba lagi.", ok: false };
    }
  }

  revalidateReminders();
  return { error: null, ok: true };
}

export async function deleteReminderAction(
  _prev: ReminderActionState,
  formData: FormData,
): Promise<ReminderActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = reminderIdSchema.safeParse(readField(formData, "id"));

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("reminders")
    .delete()
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa menghapus pengingat. Coba lagi.", ok: false };
  }

  revalidateReminders();
  return { error: null, ok: true };
}
