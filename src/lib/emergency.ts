export const DEFAULT_EMERGENCY_TARGET_MONTHS = 6;
export const MIN_EMERGENCY_TARGET_MONTHS = 3;
export const MAX_EMERGENCY_TARGET_MONTHS = 12;
export const EMERGENCY_WARN_MONTHS = 3;

export function monthlyExpenseBasis(expense: number, saving: number) {
  return Math.max(0, expense - saving);
}

export function monthsCoveredTenths(balance: number, monthlyExpense: number) {
  if (monthlyExpense <= 0) {
    return null;
  }

  return Math.floor((balance * 10) / monthlyExpense);
}

export function formatMonthsCovered(tenths: number) {
  const whole = Math.floor(tenths / 10);
  const fraction = tenths % 10;
  return fraction === 0 ? `${whole} kali` : `${whole},${fraction} kali`;
}

export function emergencyTargetAmount(monthlyExpense: number, targetMonths: number) {
  return monthlyExpense * targetMonths;
}

export function emergencyShortfall(
  balance: number,
  monthlyExpense: number,
  targetMonths: number,
) {
  return Math.max(0, emergencyTargetAmount(monthlyExpense, targetMonths) - balance);
}
