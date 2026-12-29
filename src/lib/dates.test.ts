import { describe, expect, test } from "vitest";

import { isMonthValue, monthRange } from "@/lib/dates";

describe("isMonthValue", () => {
  test("menerima bulan kalender yang valid", () => {
    expect(isMonthValue("2026-12")).toBe(true);
    expect(isMonthValue("2026-01")).toBe(true);
  });

  test("menolak format atau bulan di luar 01-12", () => {
    expect(isMonthValue("2026-13")).toBe(false);
    expect(isMonthValue("2026-00")).toBe(false);
    expect(isMonthValue("2026-12-01")).toBe(false);
  });
});

describe("monthRange", () => {
  test("Februari tahun kabisat berakhir tanggal 29", () => {
    expect(monthRange("2028-02")).toEqual({
      start: "2028-02-01",
      end: "2028-02-29",
    });
  });
});
