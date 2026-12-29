import type { ReminderBucket, ReminderRepeat } from "@/lib/reminder-dates";

export type ReminderItem = {
  id: string;
  title: string;
  dueAt: string;
  date: string;
  time: string;
  repeat: ReminderRepeat;
  repeatDay: number;
  repeatMonth: number;
  doneAt: string | null;
  bucket: ReminderBucket;
};

export type ReminderDraft = {
  id?: string;
  title: string;
  date: string;
  time: string;
  repeat: ReminderRepeat;
};

export type ReminderBillItem = {
  id: string;
  name: string;
  amount: number;
  nextDueDate: string;
  statusLabel: string | null;
};
