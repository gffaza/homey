import { describe, expect, test } from "vitest";

import {
  evaluateCheckup,
  formatBpsPercent,
  ratioBps,
} from "@/lib/checkup";

const baseInput = {
  income: 10_000_000,
  expense: 7_000_000,
  living: 5_000_000,
  installment: 1_000_000,
  saving: 1_500_000,
  emergencyBalance: null as number | null,
};

describe("ratioBps", () => {
  test("mengembalikan null jika penyebut 0", () => {
    expect(ratioBps(1000, 0)).toBeNull();
  });

  test("memakai pembagian bulat basis point", () => {
    expect(ratioBps(2_500_000, 8_653_961)).toBe(2888);
  });
});

describe("formatBpsPercent", () => {
  test("menampilkan persen bulat", () => {
    expect(formatBpsPercent(2888)).toBe("28%");
  });
});

describe("evaluateCheckup", () => {
  test("menandai rasio belum tersedia jika tidak ada pemasukan", () => {
    const metrics = evaluateCheckup({
      income: 0,
      expense: 0,
      living: 0,
      installment: 0,
      saving: 0,
      emergencyBalance: null,
    });

    expect(metrics.find((metric) => metric.id === "cashflow")?.status).toBe(
      "unavailable",
    );
    expect(metrics.find((metric) => metric.id === "living")?.status).toBe(
      "unavailable",
    );
  });

  test("lulus jika arus kas, cicilan, tabungan, dan kebutuhan sesuai ambang", () => {
    const metrics = evaluateCheckup(baseInput);

    expect(metrics.find((metric) => metric.id === "cashflow")?.status).toBe("pass");
    expect(metrics.find((metric) => metric.id === "installment")?.status).toBe(
      "pass",
    );
    expect(metrics.find((metric) => metric.id === "investment")?.status).toBe(
      "pass",
    );
    expect(metrics.find((metric) => metric.id === "living")?.status).toBe("pass");
  });

  test("tabungan di atas 20% menjadi peringatan", () => {
    const metrics = evaluateCheckup({
      ...baseInput,
      expense: 6_000_000,
      living: 4_000_000,
      installment: 0,
      saving: 4_000_000,
    });

    expect(metrics.find((metric) => metric.id === "investment")?.status).toBe(
      "warn",
    );
  });

  test("dana darurat belum tersedia jika saldo belum diisi", () => {
    const metrics = evaluateCheckup({
      ...baseInput,
      expense: 1_000_000,
      living: 1_000_000,
      installment: 0,
      saving: 0,
    });

    expect(metrics.find((metric) => metric.id === "emergency")?.status).toBe(
      "unavailable",
    );
    expect(metrics.find((metric) => metric.id === "solvency")?.status).toBe(
      "unavailable",
    );
  });

  test("dana darurat lulus jika saldo menutup target bulan", () => {
    const metrics = evaluateCheckup({
      ...baseInput,
      emergencyBalance: 33_000_000,
      emergencyTargetMonths: 6,
    });

    expect(metrics.find((metric) => metric.id === "emergency")?.status).toBe(
      "pass",
    );
    expect(metrics.find((metric) => metric.id === "emergency")?.displayValue).toBe(
      "6 kali",
    );
  });

  test("dana darurat gagal jika cadangan di bawah 3 bulan", () => {
    const metrics = evaluateCheckup({
      ...baseInput,
      emergencyBalance: 10_000_000,
    });

    expect(metrics.find((metric) => metric.id === "emergency")?.status).toBe(
      "fail",
    );
  });

  test("solvabilitas lulus jika aset lebih besar dari utang", () => {
    const metrics = evaluateCheckup({
      ...baseInput,
      emergencyBalance: 36_000_000,
      hasAssetRecords: true,
      totalAssets: 101_600_000,
      totalDebt: 2_700_000,
    });

    expect(metrics.find((metric) => metric.id === "solvency")?.status).toBe(
      "pass",
    );
  });

  test("solvabilitas gagal jika utang lebih besar dari aset", () => {
    const metrics = evaluateCheckup({
      ...baseInput,
      hasAssetRecords: true,
      totalAssets: 1_000_000,
      totalDebt: 2_700_000,
    });

    expect(metrics.find((metric) => metric.id === "solvency")?.status).toBe(
      "fail",
    );
  });
});
