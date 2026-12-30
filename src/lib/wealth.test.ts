import { describe, expect, test } from "vitest";

import {
  evaluateWealth,
  formatSignedBpsPercent,
  netWorthGrowthBps,
  snapshotDateForMonth,
} from "@/lib/wealth";

describe("evaluateWealth", () => {
  test("menjumlahkan kas, investasi, dana darurat, dan utang", () => {
    const position = evaluateWealth({
      cashAccounts: 13_200_000,
      emergencyBalance: 36_000_000,
      investAssets: 52_400_000,
      fixedAssets: 65_600_196,
      shortDebt: 2_700_000,
      longDebt: 0,
      includeFixedAssets: true,
      hasAssetAccounts: true,
    });

    expect(position.cashAssets).toBe(49_200_000);
    expect(position.totalAssets).toBe(167_200_196);
    expect(position.totalDebt).toBe(2_700_000);
    expect(position.netWorth).toBe(164_500_196);
    expect(position.hasAssetRecords).toBe(true);
  });

  test("bisa mengeluarkan aset tetap dari total", () => {
    const position = evaluateWealth({
      cashAccounts: 13_200_000,
      emergencyBalance: null,
      investAssets: 52_400_000,
      fixedAssets: 65_600_196,
      shortDebt: 2_700_000,
      longDebt: 0,
      includeFixedAssets: false,
      hasAssetAccounts: true,
    });

    expect(position.totalAssets).toBe(65_600_000);
    expect(position.netWorth).toBe(62_900_000);
  });
});

describe("netWorthGrowthBps", () => {
  test("mengembalikan null jika snapshot sebelumnya kosong atau 0", () => {
    expect(netWorthGrowthBps(10_000_000, null)).toBeNull();
    expect(netWorthGrowthBps(10_000_000, 0)).toBeNull();
  });

  test("menghitung pertumbuhan dalam basis point", () => {
    expect(netWorthGrowthBps(110_000_000, 100_000_000)).toBe(1000);
    expect(formatSignedBpsPercent(1000)).toBe("10%");
    expect(formatSignedBpsPercent(-350)).toBe("-3%");
  });
});

describe("snapshotDateForMonth", () => {
  test("memakai hari terakhir jika snapshotDay 0", () => {
    expect(snapshotDateForMonth("2026-02", 0)).toBe("2026-02-28");
  });

  test("membatasi tanggal 31 ke akhir bulan", () => {
    expect(snapshotDateForMonth("2026-02", 28)).toBe("2026-02-28");
  });
});
