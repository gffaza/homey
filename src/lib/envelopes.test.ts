import { describe, expect, test } from "vitest";

import {
  allocateEnvelope,
  DEFAULT_ENVELOPE_TEMPLATE,
  envelopeUsagePercent,
  evaluateEnvelopes,
} from "@/lib/envelopes";

describe("allocateEnvelope", () => {
  test("membulatkan ke bawah dalam rupiah utuh", () => {
    expect(allocateEnvelope(8_653_961, 2_000)).toBe(1_730_792);
  });

  test("mengembalikan 0 jika tidak ada pemasukan", () => {
    expect(allocateEnvelope(0, 5_000)).toBe(0);
  });
});

describe("evaluateEnvelopes", () => {
  test("membagi pemasukan 50/20/30 dan menaruh sisa pembulatan terpisah", () => {
    const plan = evaluateEnvelopes({
      income: 8_653_961,
      living: 0,
      wants: 0,
      saving: 0,
      installment: 0,
      other: 0,
      template: DEFAULT_ENVELOPE_TEMPLATE,
    });

    expect(plan.envelopes.map((item) => item.allocated)).toEqual([
      4_326_980, 1_730_792, 2_596_188,
    ]);
    expect(plan.roundingRemainder).toBe(1);
  });

  test("menghitung sisa amplop dari belanja kelompok terkait", () => {
    const plan = evaluateEnvelopes({
      income: 10_000_000,
      living: 5_000_000,
      wants: 0,
      saving: 1_500_000,
      installment: 1_000_000,
      other: 0,
      template: DEFAULT_ENVELOPE_TEMPLATE,
    });

    expect(plan.envelopes[0]?.remaining).toBe(0);
    expect(plan.envelopes[1]?.remaining).toBe(2_000_000);
    expect(plan.envelopes[2]?.remaining).toBe(1_500_000);
    expect(plan.unassignedSpent).toBe(1_000_000);
  });
});

describe("envelopeUsagePercent", () => {
  test("membatasi pemakaian di 100 persen", () => {
    expect(envelopeUsagePercent(6_000_000, 5_000_000)).toBe(100);
  });
});
