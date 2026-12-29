const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH_VALUE = /^(\d{4})-(\d{2})$/;

export type BillDueStatus = "overdue" | "today" | "soon" | "later";

type DateParts = {
  year: number;
  month: number;
  day: number;
};

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function parseIsoDate(value: string): DateParts {
  const match = ISO_DATE.exec(value);

  if (!match) {
    throw new Error("Tanggal tidak valid");
  }

  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

export function toIsoDate(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number) {
  if (month === 2) {
    return isLeapYear(year) ? 29 : 28;
  }

  if (month === 4 || month === 6 || month === 9 || month === 11) {
    return 30;
  }

  return 31;
}

export function clampDueDay(year: number, month: number, dueDay: number) {
  return Math.min(Math.max(dueDay, 1), daysInMonth(year, month));
}

export function dueDateInMonth(monthValue: string, dueDay: number) {
  const match = MONTH_VALUE.exec(monthValue);

  if (!match) {
    throw new Error("Bulan tidak valid");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  return toIsoDate(year, month, clampDueDay(year, month, dueDay));
}

export function nextMonthlyDueDate(currentDue: string, dueDay: number) {
  const { year, month } = parseIsoDate(currentDue);
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;

  return toIsoDate(
    nextYear,
    nextMonth,
    clampDueDay(nextYear, nextMonth, dueDay),
  );
}

export function dueDateOnOrAfter(today: string, dueDay: number) {
  const { year, month } = parseIsoDate(today);
  const thisMonthDue = toIsoDate(
    year,
    month,
    clampDueDay(year, month, dueDay),
  );

  if (thisMonthDue >= today) {
    return thisMonthDue;
  }

  return nextMonthlyDueDate(thisMonthDue, dueDay);
}

export function addCalendarDays(isoDate: string, days: number) {
  const { year, month, day } = parseIsoDate(isoDate);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));

  return toIsoDate(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth() + 1,
    shifted.getUTCDate(),
  );
}

export function diffCalendarDays(from: string, to: string) {
  const start = parseIsoDate(from);
  const end = parseIsoDate(to);
  const startUtc = Date.UTC(start.year, start.month - 1, start.day);
  const endUtc = Date.UTC(end.year, end.month - 1, end.day);

  return Math.round((endUtc - startUtc) / 86_400_000);
}

export function billDueStatus(dueDate: string, today: string): BillDueStatus {
  if (dueDate < today) {
    return "overdue";
  }

  if (dueDate === today) {
    return "today";
  }

  if (dueDate <= addCalendarDays(today, 7)) {
    return "soon";
  }

  return "later";
}

export function billDueStatusLabel(dueDate: string, today: string) {
  const status = billDueStatus(dueDate, today);

  if (status === "overdue") {
    return "Terlambat";
  }

  if (status === "today") {
    return "Hari ini";
  }

  if (status === "soon") {
    return "7 hari lagi";
  }

  return null;
}
