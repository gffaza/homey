import { describe, expect, test } from "vitest";

import { evaluateYearProjection, regularBalance } from "@/lib/projection";

function month(
  value: string,
  income: number,
  expense: number,
  bonus = 0,
) {
  return {
    month: value,
    income,
    expense,
    balance: income - expense,
    bonus,
  };
}

const emptyYear = Array.from({ length: 12 }, (_, index) =>
  month(`2026-${String(index + 1).padStart(2, "0")}`, 0, 0),
);

describe("regularBalance", () => {
  test("mengeluarkan bonus dari sisa bulan", () => {
    expect(regularBalance(month("2026-06", 12_000_000, 8_000_000, 2_000_000))).toBe(
      2_000_000,
    );
  });
});

describe("evaluateYearProjection", () => {
  test("memakai sisa aktual untuk bulan berjalan dan sebelumnya", () => {
    const months = emptyYear.map((item) =>
      item.month === "2026-12" ? month("2026-12", 10_000_000, 7_500_000) : item,
    );
    const projection = evaluateYearProjection({
      year: 2026,
      currentMonth: "2026-12",
      months,
    });

    expect(projection.remainingMonths).toBe(0);
    expect(projection.actualBalance).toBe(2_500_000);
    expect(projection.yearEndBalance).toBe(2_500_000);
    expect(projection.months.every((item) => item.kind === "actual")).toBe(true);
  });

  test("memproyeksikan sisa biasa sampai Desember tanpa mengulang bonus", () => {
    const months = emptyYear.map((item) => {
      if (item.month === "2026-05") {
        return month("2026-05", 12_000_000, 8_000_000, 2_000_000);
      }

      if (item.month === "2026-06") {
        return month("2026-06", 10_000_000, 7_500_000);
      }

      return item;
    });
    const projection = evaluateYearProjection({
      year: 2026,
      currentMonth: "2026-06",
      months,
    });

    expect(projection.baselineRegularBalance).toBe(2_000_000);
    expect(projection.remainingMonths).toBe(6);
    expect(projection.actualBalance).toBe(6_500_000);
    expect(projection.projectedBalance).toBe(12_000_000);
    expect(projection.bonusRecorded).toBe(2_000_000);
    expect(projection.yearEndBalance).toBe(18_500_000);
    expect(projection.months.find((item) => item.month === "2026-07")?.kind).toBe(
      "projected",
    );
  });

  test("tahun depan memproyeksikan 12 bulan dari sisa biasa terakhir", () => {
    const priorMonths = emptyYear.map((item) =>
      item.month === "2026-12" ? month("2026-12", 10_000_000, 7_500_000) : item,
    );
    const months = Array.from({ length: 12 }, (_, index) =>
      month(`2027-${String(index + 1).padStart(2, "0")}`, 0, 0),
    );
    const projection = evaluateYearProjection({
      year: 2027,
      currentMonth: "2026-12",
      months,
      priorMonths,
    });

    expect(projection.remainingMonths).toBe(12);
    expect(projection.actualBalance).toBe(0);
    expect(projection.baselineRegularBalance).toBe(2_500_000);
    expect(projection.yearEndBalance).toBe(30_000_000);
    expect(projection.months.every((item) => item.kind === "projected")).toBe(
      true,
    );
  });

  test("Januari memakai sisa biasa Desember tahun sebelumnya", () => {
    const priorMonths = [
      month("2026-12", 12_000_000, 8_000_000, 2_000_000),
    ];
    const months = Array.from({ length: 12 }, (_, index) =>
      month(`2027-${String(index + 1).padStart(2, "0")}`, 0, 0),
    );
    const projection = evaluateYearProjection({
      year: 2027,
      currentMonth: "2027-01",
      months,
      priorMonths,
    });

    expect(projection.baselineRegularBalance).toBe(2_000_000);
    expect(projection.remainingMonths).toBe(11);
    expect(projection.actualBalance).toBe(0);
    expect(projection.yearEndBalance).toBe(22_000_000);
  });

  test("tahun lampau hanya memakai angka aktual", () => {
    const months = Array.from({ length: 12 }, (_, index) =>
      month(`2025-${String(index + 1).padStart(2, "0")}`, 1_000_000, 400_000),
    );
    const projection = evaluateYearProjection({
      year: 2025,
      currentMonth: "2026-12",
      months,
    });

    expect(projection.remainingMonths).toBe(0);
    expect(projection.yearEndBalance).toBe(7_200_000);
  });
});
