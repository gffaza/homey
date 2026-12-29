import { describe, expect, test } from "vitest";

import {
  isoToJakartaDate,
  isoToJakartaTime,
  jakartaDateTimeToIso,
  nextReminderOccurrence,
  reminderBucket,
} from "@/lib/reminder-dates";

describe("jakartaDateTimeToIso", () => {
  test("jam Jakarta disimpan sebagai UTC", () => {
    expect(jakartaDateTimeToIso("2026-12-29", "08:00")).toBe(
      "2026-12-29T01:00:00.000Z",
    );
  });

  test("baca ulang tanggal dan jam di Asia/Jakarta", () => {
    const iso = jakartaDateTimeToIso("2026-12-29", "21:30");
    expect(isoToJakartaDate(iso)).toBe("2026-12-29");
    expect(isoToJakartaTime(iso)).toBe("21:30");
  });
});

describe("nextReminderOccurrence", () => {
  test("harian dan mingguan", () => {
    expect(nextReminderOccurrence("2026-12-29", "08:00", "daily", 29, 12)).toEqual({
      date: "2026-12-30",
      time: "08:00",
    });
    expect(nextReminderOccurrence("2026-12-29", "08:00", "weekly", 29, 12)).toEqual({
      date: "2027-01-05",
      time: "08:00",
    });
  });

  test("bulanan tanggal 31 dijepit di Februari, lalu kembali ke 31", () => {
    expect(nextReminderOccurrence("2026-01-31", "09:00", "monthly", 31, 1)).toEqual({
      date: "2026-02-28",
      time: "09:00",
    });
    expect(nextReminderOccurrence("2026-02-28", "09:00", "monthly", 31, 1)).toEqual({
      date: "2026-03-31",
      time: "09:00",
    });
  });

  test("tahunan 29 Februari menjadi 28 di tahun biasa", () => {
    expect(nextReminderOccurrence("2028-02-29", "07:15", "yearly", 29, 2)).toEqual({
      date: "2029-02-28",
      time: "07:15",
    });
    expect(nextReminderOccurrence("2029-02-28", "07:15", "yearly", 29, 2)).toEqual({
      date: "2030-02-28",
      time: "07:15",
    });
    expect(nextReminderOccurrence("2031-02-28", "07:15", "yearly", 29, 2)).toEqual({
      date: "2032-02-29",
      time: "07:15",
    });
  });
});

describe("reminderBucket", () => {
  const today = "2026-12-29";

  test("kelompok terlambat, hari ini, besok, dan selesai", () => {
    expect(
      reminderBucket(jakartaDateTimeToIso("2026-12-28", "08:00"), today, null),
    ).toBe("overdue");
    expect(
      reminderBucket(jakartaDateTimeToIso("2026-12-29", "08:00"), today, null),
    ).toBe("today");
    expect(
      reminderBucket(jakartaDateTimeToIso("2026-12-30", "08:00"), today, null),
    ).toBe("tomorrow");
    expect(
      reminderBucket(
        jakartaDateTimeToIso("2026-12-29", "08:00"),
        today,
        "2026-12-29T01:00:00.000Z",
      ),
    ).toBe("done");
  });
});
