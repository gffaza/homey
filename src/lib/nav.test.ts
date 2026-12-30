import { describe, expect, it } from "vitest";

import { resolveReturnPath, withDari } from "@/lib/nav";

describe("resolveReturnPath", () => {
  it("mengembalikan Beranda jika asal valid", () => {
    expect(resolveReturnPath("/")).toBe("/");
  });

  it("menolak path di luar daftar aman", () => {
    expect(resolveReturnPath("/checkup")).toBe("/lainnya");
    expect(resolveReturnPath("https://contoh.test")).toBe("/lainnya");
    expect(resolveReturnPath(null)).toBe("/lainnya");
  });
});

describe("withDari", () => {
  it("menempelkan asal Beranda ke tautan", () => {
    expect(withDari("/dana-darurat", "/")).toBe("/dana-darurat?dari=%2F");
    expect(withDari("/checkup?bulan=2026-12", "/")).toBe(
      "/checkup?bulan=2026-12&dari=%2F",
    );
  });

  it("tidak menambah query jika asal Lainnya atau kosong", () => {
    expect(withDari("/tagihan", "/lainnya")).toBe("/tagihan");
    expect(withDari("/tagihan", null)).toBe("/tagihan");
  });
});
