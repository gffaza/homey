"use client";

import { useState } from "react";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { PayBillButton } from "@/features/bills/pay-bill-button";
import { CompleteReminderButton } from "@/features/reminders/complete-reminder-button";
import { ReminderSheet } from "@/features/reminders/reminder-sheet";
import type {
  ReminderBillItem,
  ReminderDraft,
  ReminderItem,
} from "@/features/reminders/types";
import { formatShortDate } from "@/lib/dates";
import { formatRupiah } from "@/lib/money";
import {
  formatReminderWhen,
  repeatLabel,
  type ReminderBucket,
} from "@/lib/reminder-dates";
import { withDari } from "@/lib/nav";
import { cn } from "@/lib/utils";

const groups: { bucket: ReminderBucket; title: string }[] = [
  { bucket: "overdue", title: "Terlambat" },
  { bucket: "today", title: "Hari ini" },
  { bucket: "tomorrow", title: "Besok" },
  { bucket: "upcoming", title: "Mendatang" },
  { bucket: "done", title: "Selesai" },
];

export function RemindersBoard({
  reminders,
  bills,
  today,
}: {
  reminders: ReminderItem[];
  bills: ReminderBillItem[];
  today: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<ReminderDraft | null>(null);
  const [session, setSession] = useState(0);

  function openCreate() {
    setDraft({
      title: "",
      date: today,
      time: "08:00",
      repeat: "none",
    });
    setSession((value) => value + 1);
    setOpen(true);
  }

  function openEdit(reminder: ReminderItem) {
    setDraft({
      id: reminder.id,
      title: reminder.title,
      date: reminder.date,
      time: reminder.time,
      repeat: reminder.repeat,
    });
    setSession((value) => value + 1);
    setOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-xl font-semibold tracking-tight">Reminder</h1>
        <Button type="button" className="min-h-11" onClick={openCreate}>
          Tambah pengingat
        </Button>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">
            Tagihan jatuh tempo
          </h2>
          <Link
            href={withDari("/tagihan", "/reminder")}
            className="flex min-h-11 items-center text-sm font-medium"
          >
            Kelola tagihan
          </Link>
        </div>
        {bills.length === 0 ? (
          <EmptyState
            title="Tidak ada tagihan dekat"
            description="Tagihan yang jatuh tempo dalam 7 hari akan muncul di sini."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {bills.map((bill) => (
              <li key={bill.id} className="rounded-xl border p-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{bill.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {formatShortDate(bill.nextDueDate)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold">
                    {formatRupiah(bill.amount)}
                  </span>
                </div>
                {bill.statusLabel ? (
                  <p className="mt-2 text-sm font-medium">{bill.statusLabel}</p>
                ) : null}
                <div className="mt-3">
                  <PayBillButton
                    billId={bill.id}
                    expectedDueDate={bill.nextDueDate}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {reminders.length === 0 ? (
        <EmptyState
          title="Belum ada pengingat"
          description="Tambah judul, tanggal, dan jam supaya tidak terlewat."
          action={
            <Button type="button" className="min-h-11" onClick={openCreate}>
              Tambah pengingat
            </Button>
          }
        />
      ) : (
        groups.map((group) => {
          const items = reminders.filter(
            (reminder) => reminder.bucket === group.bucket,
          );

          if (items.length === 0) {
            return null;
          }

          return (
            <section key={group.bucket} className="flex flex-col gap-3">
              <h2 className="text-sm font-medium text-muted-foreground">
                {group.title}
              </h2>
              <ul className="flex flex-col gap-3">
                {items.map((reminder) => (
                  <li key={reminder.id} className="rounded-xl border p-3">
                    <button
                      type="button"
                      className="flex min-h-11 w-full flex-col items-start text-left"
                      onClick={() => openEdit(reminder)}
                    >
                      <span
                        className={cn(
                          "font-medium",
                          reminder.doneAt && "text-muted-foreground line-through",
                        )}
                      >
                        {reminder.title}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {formatReminderWhen(reminder.dueAt)} ·{" "}
                        {repeatLabel(reminder.repeat)}
                      </span>
                    </button>
                    {reminder.doneAt ? null : (
                      <div className="mt-3">
                        <CompleteReminderButton reminderId={reminder.id} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}

      {draft ? (
        <ReminderSheet
          key={session}
          open={open}
          draft={draft}
          onOpenChange={setOpen}
        />
      ) : null}
    </div>
  );
}
