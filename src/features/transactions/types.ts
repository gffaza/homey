import type { FinanceBucket } from "@/lib/buckets";

export type TransactionType = "income" | "expense";

export type CategoryOption = {
  id: string;
  name: string;
  type: TransactionType;
  bucket: FinanceBucket;
  is_active: boolean;
  sort_order: number;
};

export type TransactionListItem = {
  id: string;
  type: TransactionType;
  amount: number;
  date: string;
  note: string | null;
  categoryId: string;
  categoryName: string;
};

export type TransactionDraft = {
  id?: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  date: string;
  note: string;
};
