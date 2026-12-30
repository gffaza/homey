import type { FinanceBucket } from "@/lib/buckets";
import type { TransactionType } from "@/features/transactions/types";

export type CategoryItem = {
  id: string;
  name: string;
  type: TransactionType;
  bucket: FinanceBucket;
  isActive: boolean;
  sortOrder: number;
};

export type CategoryDraft = {
  id?: string;
  name: string;
  type: TransactionType;
  bucket: FinanceBucket;
  isActive: boolean;
};
