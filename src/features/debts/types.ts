export type RunningDebt = {
  id: string;
  name: string;
  remainingAmount: number;
  monthlyInstallment: number | null;
  isActive: boolean;
};

export type DebtDraft = {
  id?: string;
  name: string;
  remainingAmount: number;
  monthlyInstallment: number | null;
  isActive: boolean;
};
