import { type NextRequest } from "next/server";

import { addCalendarDays } from "@/lib/bill-dates";
import { isCronAuthorized } from "@/lib/cron-auth";
import { buildDailyDigest } from "@/lib/daily-digest";
import { todayInJakarta } from "@/lib/dates";
import { configureWebPush, sendPushNotification } from "@/lib/push";
import { createAdminClient } from "@/lib/supabase/admin";
import { connection } from "next/server";

export async function GET(request: NextRequest) {
  await connection();

  if (!isCronAuthorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    configureWebPush();
  } catch {
    return Response.json(
      { ok: false, error: "Kunci VAPID belum diatur." },
      { status: 500 },
    );
  }

  const today = todayInJakarta();
  const tomorrow = addCalendarDays(today, 1);
  const supabase = createAdminClient();

  const [{ data: subscriptions, error: subscriptionError }, { data: bills, error: billError }, { data: reminders, error: reminderError }] =
    await Promise.all([
      supabase.from("push_subscriptions").select("id, household_id, endpoint, p256dh, auth"),
      supabase
        .from("recurring_bills")
        .select("household_id, name, next_due_date")
        .eq("active", true)
        .lte("next_due_date", today),
      supabase
        .from("reminders")
        .select("household_id, title, due_at")
        .is("done_at", null)
        .gte("due_at", `${today}T00:00:00+07:00`)
        .lt("due_at", `${tomorrow}T00:00:00+07:00`),
    ]);

  if (subscriptionError || billError || reminderError) {
    return Response.json(
      { ok: false, error: "Tidak bisa memuat data ringkasan." },
      { status: 500 },
    );
  }

  const billsByHousehold = new Map<string, { name: string; overdue: boolean }[]>();
  for (const bill of bills ?? []) {
    const list = billsByHousehold.get(bill.household_id) ?? [];
    list.push({
      name: bill.name,
      overdue: bill.next_due_date < today,
    });
    billsByHousehold.set(bill.household_id, list);
  }

  const remindersByHousehold = new Map<string, { title: string }[]>();
  for (const reminder of reminders ?? []) {
    const list = remindersByHousehold.get(reminder.household_id) ?? [];
    list.push({ title: reminder.title });
    remindersByHousehold.set(reminder.household_id, list);
  }

  let sent = 0;
  let skipped = 0;
  let removed = 0;

  for (const subscription of subscriptions ?? []) {
    const digest = buildDailyDigest({
      bills: billsByHousehold.get(subscription.household_id) ?? [],
      reminders: remindersByHousehold.get(subscription.household_id) ?? [],
    });

    if (!digest) {
      skipped += 1;
      continue;
    }

    const result = await sendPushNotification(subscription, digest);

    if (result.gone) {
      await supabase.from("push_subscriptions").delete().eq("id", subscription.id);
      removed += 1;
      continue;
    }

    if (result.ok) {
      sent += 1;
    }
  }

  return Response.json({
    ok: true,
    date: today,
    sent,
    skipped,
    removed,
  });
}
