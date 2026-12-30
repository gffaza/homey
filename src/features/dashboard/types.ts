export type CategoryExpense = {
  id: string;
  name: string;
  total: number;
};

export type MonthlySummary = {
  income: number;
  expense: number;
  balance: number;
  living: number;
  wants: number;
  installment: number;
  saving: number;
  other: number;
  consumption: number;
  categories: CategoryExpense[];
};

export type DashboardBill = {
  id: string;
  name: string;
  amount: number;
  nextDueDate: string;
  statusLabel: string | null;
};

export type DashboardReminder = {
  id: string;
  title: string;
  time: string;
  repeatLabel: string;
};

export type ExportTransactionRow = {
  date: string;
  typeLabel: string;
  categoryName: string;
  bucketLabel: string;
  amount: number;
  note: string;
  recordedBy: string;
};
