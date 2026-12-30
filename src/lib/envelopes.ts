export const ENVELOPE_BPS_TOTAL = 10_000;

export const DEFAULT_ENVELOPE_TEMPLATE = {
  livingBps: 5_000,
  wantsBps: 2_000,
  futureBps: 3_000,
} as const;

export type EnvelopeTemplate = {
  livingBps: number;
  wantsBps: number;
  futureBps: number;
};

export type EnvelopeId = "living" | "wants" | "future";

export type EnvelopeSlice = {
  id: EnvelopeId;
  title: string;
  percent: number;
  allocated: number;
  spent: number;
  remaining: number;
};

export type EnvelopePlan = {
  income: number;
  envelopes: EnvelopeSlice[];
  roundingRemainder: number;
  unassignedSpent: number;
};

const ENVELOPE_TITLES: Record<EnvelopeId, string> = {
  living: "Kebutuhan",
  wants: "Keinginan",
  future: "Masa depan",
};

export function percentToBps(percent: number) {
  return percent * 100;
}

export function bpsToPercent(bps: number) {
  return Math.floor(bps / 100);
}

export function allocateEnvelope(income: number, bps: number) {
  if (income <= 0 || bps <= 0) {
    return 0;
  }

  return Math.floor((income * bps) / ENVELOPE_BPS_TOTAL);
}

export function envelopeUsagePercent(spent: number, allocated: number) {
  if (allocated <= 0) {
    return spent > 0 ? 100 : 0;
  }

  return Math.min(100, Math.floor((spent * 100) / allocated));
}

export function evaluateEnvelopes(input: {
  income: number;
  living: number;
  wants: number;
  saving: number;
  installment: number;
  other: number;
  template: EnvelopeTemplate;
}): EnvelopePlan {
  const livingAllocated = allocateEnvelope(input.income, input.template.livingBps);
  const wantsAllocated = allocateEnvelope(input.income, input.template.wantsBps);
  const futureAllocated = allocateEnvelope(input.income, input.template.futureBps);
  const allocatedTotal = livingAllocated + wantsAllocated + futureAllocated;

  const envelopes: EnvelopeSlice[] = [
    {
      id: "living",
      title: ENVELOPE_TITLES.living,
      percent: bpsToPercent(input.template.livingBps),
      allocated: livingAllocated,
      spent: input.living,
      remaining: livingAllocated - input.living,
    },
    {
      id: "wants",
      title: ENVELOPE_TITLES.wants,
      percent: bpsToPercent(input.template.wantsBps),
      allocated: wantsAllocated,
      spent: input.wants,
      remaining: wantsAllocated - input.wants,
    },
    {
      id: "future",
      title: ENVELOPE_TITLES.future,
      percent: bpsToPercent(input.template.futureBps),
      allocated: futureAllocated,
      spent: input.saving,
      remaining: futureAllocated - input.saving,
    },
  ];

  return {
    income: input.income,
    envelopes,
    roundingRemainder: Math.max(0, input.income - allocatedTotal),
    unassignedSpent: input.installment + input.other,
  };
}
