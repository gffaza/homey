export const FINANCE_BUCKETS = [
  "income",
  "living",
  "wants",
  "installment",
  "saving",
  "other",
] as const;

export type FinanceBucket = (typeof FINANCE_BUCKETS)[number];

export const EXPENSE_BUCKETS = [
  "living",
  "wants",
  "installment",
  "saving",
  "other",
] as const;

export type ExpenseBucket = (typeof EXPENSE_BUCKETS)[number];

const BUCKET_LABELS: Record<FinanceBucket, string> = {
  income: "Pemasukan",
  living: "Kebutuhan",
  wants: "Keinginan",
  installment: "Cicilan",
  saving: "Tabungan",
  other: "Lainnya",
};

export function bucketLabel(bucket: FinanceBucket) {
  return BUCKET_LABELS[bucket];
}

export function isFinanceBucket(value: string): value is FinanceBucket {
  return (FINANCE_BUCKETS as readonly string[]).includes(value);
}

export function defaultBucketForType(type: "income" | "expense"): FinanceBucket {
  return type === "income" ? "income" : "other";
}
