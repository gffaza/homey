import { describe, expect, test } from "vitest";

import { buildCsv, csvDownloadBody, escapeCsvCell } from "@/lib/csv";

describe("escapeCsvCell", () => {
  test("sel biasa tidak diubah", () => {
    expect(escapeCsvCell("Makanan")).toBe("Makanan");
  });

  test("mencegah CSV injection pada rumus spreadsheet", () => {
    expect(escapeCsvCell("=1+1")).toBe(`"'=1+1"`);
    expect(escapeCsvCell("+cmd")).toBe(`"'+cmd"`);
    expect(escapeCsvCell("-2+3")).toBe(`"'-2+3"`);
    expect(escapeCsvCell("@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(escapeCsvCell("  =HYPERLINK(\"x\")")).toBe(
      `"'  =HYPERLINK(""x"")"`,
    );
  });

  test("mengutip sel yang berisi pemisah atau kutip", () => {
    expect(escapeCsvCell("nasi; ayam")).toBe(`"nasi; ayam"`);
    expect(escapeCsvCell('catatan "penting"')).toBe(`"catatan ""penting"""`);
  });
});

describe("buildCsv", () => {
  test("memakai titik koma dan CRLF", () => {
    expect(buildCsv([["Tanggal", "Jumlah"], ["2026-12-29", "15000"]])).toBe(
      "Tanggal;Jumlah\r\n2026-12-29;15000",
    );
  });
});

describe("csvDownloadBody", () => {
  test("menambah BOM UTF-8 agar Excel membaca karakter Indonesia", () => {
    expect(csvDownloadBody("Jumlah")).toBe("\uFEFFJumlah\r\n");
  });
});
