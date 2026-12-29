import { describe, expect, test } from "vitest";

import { isCronAuthorized } from "@/lib/cron-auth";

describe("isCronAuthorized", () => {
  test("menerima header Bearer yang cocok", () => {
    expect(isCronAuthorized("Bearer rahasia-cron", "rahasia-cron")).toBe(true);
  });

  test("menolak secret kosong, header salah, atau tanpa Bearer", () => {
    expect(isCronAuthorized("Bearer rahasia-cron", undefined)).toBe(false);
    expect(isCronAuthorized("Bearer lain", "rahasia-cron")).toBe(false);
    expect(isCronAuthorized("rahasia-cron", "rahasia-cron")).toBe(false);
    expect(isCronAuthorized(null, "rahasia-cron")).toBe(false);
  });
});
