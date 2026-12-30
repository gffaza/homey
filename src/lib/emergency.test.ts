import { describe, expect, test } from "vitest";

import {
  emergencyShortfall,
  formatMonthsCovered,
  monthlyExpenseBasis,
  monthsCoveredTenths,
} from "@/lib/emergency";

describe("monthlyExpenseBasis", () => {
  test("mengeluarkan pindah tabungan dari pengeluaran", () => {
    expect(monthlyExpenseBasis(7_000_000, 1_500_000)).toBe(5_500_000);
  });
});

describe("monthsCoveredTenths", () => {
  test("mengembalikan null jika pengeluaran 0", () => {
    expect(monthsCoveredTenths(12_000_000, 0)).toBeNull();
  });

  test("menghitung kelipatan satu desimal secara bulat", () => {
    expect(monthsCoveredTenths(15_000_000, 5_500_000)).toBe(27);
    expect(formatMonthsCovered(27)).toBe("2,7 kali");
    expect(formatMonthsCovered(60)).toBe("6 kali");
  });
});

describe("emergencyShortfall", () => {
  test("menghitung kekurangan menuju target", () => {
    expect(emergencyShortfall(15_000_000, 5_500_000, 6)).toBe(18_000_000);
  });
});
