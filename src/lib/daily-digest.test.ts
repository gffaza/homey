import { describe, expect, test } from "vitest";

import { buildDailyDigest } from "@/lib/daily-digest";

describe("buildDailyDigest", () => {
  test("tidak mengirim jika tidak ada tagihan atau reminder", () => {
    expect(buildDailyDigest({ bills: [], reminders: [] })).toBeNull();
  });

  test("merangkum tagihan dan reminder hari itu", () => {
    expect(
      buildDailyDigest({
        bills: [
          { name: "Internet", overdue: false },
          { name: "Listrik", overdue: true },
        ],
        reminders: [{ title: "Bayar parkir" }],
      }),
    ).toEqual({
      title: "Homey hari ini",
      body: "2 tagihan dan 1 reminder: Internet, Listrik (terlambat), Bayar parkir",
      url: "/reminder",
    });
  });
});
