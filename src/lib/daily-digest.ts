export type DigestBill = {
  name: string;
  overdue: boolean;
};

export type DigestReminder = {
  title: string;
};

export function buildDailyDigest(input: {
  bills: DigestBill[];
  reminders: DigestReminder[];
}) {
  const billCount = input.bills.length;
  const reminderCount = input.reminders.length;

  if (billCount === 0 && reminderCount === 0) {
    return null;
  }

  const parts: string[] = [];

  if (billCount > 0) {
    parts.push(`${billCount} tagihan`);
  }

  if (reminderCount > 0) {
    parts.push(`${reminderCount} reminder`);
  }

  const names = [
    ...input.bills.map((bill) =>
      bill.overdue ? `${bill.name} (terlambat)` : bill.name,
    ),
    ...input.reminders.map((reminder) => reminder.title),
  ].slice(0, 3);

  return {
    title: "Homey hari ini",
    body: `${parts.join(" dan ")}: ${names.join(", ")}`,
    url: "/reminder",
  };
}
