import { describe, expect, test } from "vitest";

import {
  addCalendarDays,
  billDueStatus,
  billDueStatusLabel,
  clampDueDay,
  daysInMonth,
  dueDateInMonth,
  dueDateOnOrAfter,
  isLeapYear,
  nextMonthlyDueDate,
} from "@/lib/bill-dates";

describe("daysInMonth", () => {
  test("Februari tahun biasa 28 hari, tahun kabisat 29 hari", () => {
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2000, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
  });

  test("bulan 30 dan 31 hari", () => {
    expect(daysInMonth(2026, 4)).toBe(30);
    expect(daysInMonth(2026, 1)).toBe(31);
  });
});

describe("isLeapYear", () => {
  test("aturan kabisat Gregorian", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
  });
});

describe("clampDueDay", () => {
  test("tanggal 31 dijepit ke hari terakhir bulan pendek", () => {
    expect(clampDueDay(2026, 2, 31)).toBe(28);
    expect(clampDueDay(2028, 2, 31)).toBe(29);
    expect(clampDueDay(2026, 4, 31)).toBe(30);
    expect(clampDueDay(2026, 1, 31)).toBe(31);
  });
});

describe("nextMonthlyDueDate", () => {
  test("31 Januari ke Februari memakai hari terakhir Februari", () => {
    expect(nextMonthlyDueDate("2026-01-31", 31)).toBe("2026-02-28");
    expect(nextMonthlyDueDate("2028-01-31", 31)).toBe("2028-02-29");
  });

  test("setelah Februari, tanggal 31 kembali di bulan yang punya 31 hari", () => {
    expect(nextMonthlyDueDate("2026-02-28", 31)).toBe("2026-03-31");
    expect(nextMonthlyDueDate("2028-02-29", 31)).toBe("2028-03-31");
  });

  test("31 Maret menjadi 30 April, lalu 31 Mei", () => {
    expect(nextMonthlyDueDate("2026-03-31", 31)).toBe("2026-04-30");
    expect(nextMonthlyDueDate("2026-04-30", 31)).toBe("2026-05-31");
  });

  test("pergantian tahun", () => {
    expect(nextMonthlyDueDate("2026-12-31", 31)).toBe("2027-01-31");
    expect(nextMonthlyDueDate("2026-12-15", 15)).toBe("2027-01-15");
  });

  test("tanggal 31 di tahun bukan kabisat abad", () => {
    expect(nextMonthlyDueDate("2100-01-31", 31)).toBe("2100-02-28");
  });
});

describe("dueDateInMonth dan dueDateOnOrAfter", () => {
  test("jatuh tempo bulan ini dijepit sesuai panjang bulan", () => {
    expect(dueDateInMonth("2026-02", 31)).toBe("2026-02-28");
    expect(dueDateInMonth("2026-04", 31)).toBe("2026-04-30");
  });

  test("jika tanggal bulan ini sudah lewat, pakai bulan berikutnya", () => {
    expect(dueDateOnOrAfter("2026-02-10", 31)).toBe("2026-02-28");
    expect(dueDateOnOrAfter("2026-03-01", 31)).toBe("2026-03-31");
    expect(dueDateOnOrAfter("2026-03-31", 31)).toBe("2026-03-31");
    expect(dueDateOnOrAfter("2026-04-01", 31)).toBe("2026-04-30");
  });
});

describe("billDueStatus", () => {
  const today = "2026-12-29";

  test("terlambat, hari ini, dan 7 hari lagi", () => {
    expect(billDueStatus("2026-12-28", today)).toBe("overdue");
    expect(billDueStatus("2026-12-29", today)).toBe("today");
    expect(billDueStatus("2026-12-30", today)).toBe("soon");
    expect(billDueStatus("2027-01-05", today)).toBe("soon");
    expect(billDueStatus("2027-01-06", today)).toBe("later");
  });

  test("label status dalam Bahasa Indonesia", () => {
    expect(billDueStatusLabel("2026-12-20", today)).toBe("Terlambat");
    expect(billDueStatusLabel("2026-12-29", today)).toBe("Hari ini");
    expect(billDueStatusLabel("2027-01-02", today)).toBe("7 hari lagi");
    expect(billDueStatusLabel("2027-01-20", today)).toBeNull();
  });

  test("addCalendarDays melewati pergantian bulan", () => {
    expect(addCalendarDays("2026-12-29", 7)).toBe("2027-01-05");
    expect(addCalendarDays("2026-02-28", 1)).toBe("2026-03-01");
  });
});
