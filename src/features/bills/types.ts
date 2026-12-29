import type { BillDueStatus } from "@/lib/bill-dates";

export type BillCategoryOption = {
  id: string;
  name: string;
  is_active: boolean;
  sort_order: number;
};

export type RecurringBillItem = {
  id: string;
  name: string;
  amount: number;
  categoryId: string;
  categoryName: string;
  dueDay: number;
  nextDueDate: string;
  active: boolean;
  status: BillDueStatus | null;
  statusLabel: string | null;
};

export type PaidBillItem = {
  id: string;
  billId: string;
  name: string;
  amount: number;
  dueDate: string;
  paidOn: string;
};

export type BillDraft = {
  id?: string;
  name: string;
  amount: number;
  categoryId: string;
  dueDay: number;
  nextDueDate: string;
  active: boolean;
};
