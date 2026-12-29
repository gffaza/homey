import {
  addCalendarDays,
  clampDueDay,
  nextMonthlyDueDate,
  parseIsoDate,
  toIsoDate,
} from "@/lib/bill-dates";

const JAKARTA = "Asia/Jakarta";

export type ReminderRepeat = "none" | "daily" | "weekly" | "monthly" | "yearly";

export type ReminderBucket = "overdue" | "today" | "tomorrow" | "upcoming" | "done";

const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: JAKARTA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: JAKARTA,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const displayFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: JAKARTA,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function normalizeTime(time: string) {
  return time.slice(0, 5);
}

export function jakartaDateTimeToIso(date: string, time: string) {
  return new Date(`${date}T${normalizeTime(time)}:00+07:00`).toISOString();
}

export function isoToJakartaDate(iso: string) {
  return dateFormatter.format(new Date(iso));
}

export function isoToJakartaTime(iso: string) {
  return timeFormatter.format(new Date(iso));
}

export function formatReminderWhen(iso: string) {
  return displayFormatter.format(new Date(iso));
}

export function reminderBucket(
  dueAt: string,
  today: string,
  doneAt: string | null,
): ReminderBucket {
  if (doneAt) {
    return "done";
  }

  const dueDate = isoToJakartaDate(dueAt);

  if (dueDate < today) {
    return "overdue";
  }

  if (dueDate === today) {
    return "today";
  }

  if (dueDate === addCalendarDays(today, 1)) {
    return "tomorrow";
  }

  return "upcoming";
}

export function nextReminderOccurrence(
  date: string,
  time: string,
  repeat: ReminderRepeat,
  anchorDay: number,
  anchorMonth: number,
) {
  const normalizedTime = normalizeTime(time);

  if (repeat === "none") {
    return { date, time: normalizedTime };
  }

  if (repeat === "daily") {
    return { date: addCalendarDays(date, 1), time: normalizedTime };
  }

  if (repeat === "weekly") {
    return { date: addCalendarDays(date, 7), time: normalizedTime };
  }

  if (repeat === "monthly") {
    return {
      date: nextMonthlyDueDate(date, anchorDay),
      time: normalizedTime,
    };
  }

  const { year } = parseIsoDate(date);
  const nextYear = year + 1;
  return {
    date: toIsoDate(
      nextYear,
      anchorMonth,
      clampDueDay(nextYear, anchorMonth, anchorDay),
    ),
    time: normalizedTime,
  };
}

export function repeatLabel(repeat: ReminderRepeat) {
  if (repeat === "daily") {
    return "Setiap hari";
  }

  if (repeat === "weekly") {
    return "Setiap minggu";
  }

  if (repeat === "monthly") {
    return "Setiap bulan";
  }

  if (repeat === "yearly") {
    return "Setiap tahun";
  }

  return "Sekali";
}
