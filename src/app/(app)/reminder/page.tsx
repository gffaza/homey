import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import {
  getReminders,
  getUpcomingBillsForReminders,
} from "@/features/reminders/data";
import { RemindersBoard } from "@/features/reminders/reminders-board";
import { todayInJakarta } from "@/lib/dates";
import { connection } from "next/server";

async function ReminderContent() {
  await connection();
  const today = todayInJakarta();
  const [reminders, bills] = await Promise.all([
    getReminders(today),
    getUpcomingBillsForReminders(today),
  ]);

  return (
    <div className="px-4 py-4">
      <RemindersBoard reminders={reminders} bills={bills} today={today} />
    </div>
  );
}

export default function ReminderPage() {
  return (
    <Suspense fallback={<LoadingSkeleton title="Reminder" />}>
      <ReminderContent />
    </Suspense>
  );
}
