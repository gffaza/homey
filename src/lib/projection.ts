export type YearMonthSummary = {
  month: string;
  income: number;
  expense: number;
  balance: number;
  bonus: number;
};

export type ProjectionMonthKind = "actual" | "projected";

export type ProjectionMonth = YearMonthSummary & {
  kind: ProjectionMonthKind;
  regularBalance: number;
};

export type YearProjection = {
  year: number;
  months: ProjectionMonth[];
  actualBalance: number;
  projectedBalance: number;
  bonusRecorded: number;
  remainingMonths: number;
  baselineRegularBalance: number;
  yearEndBalance: number;
};

export function regularBalance(month: YearMonthSummary) {
  return month.balance - month.bonus;
}

export function evaluateYearProjection(input: {
  year: number;
  currentMonth: string;
  months: YearMonthSummary[];
  priorMonths?: YearMonthSummary[];
}): YearProjection {
  const currentYear = Number(input.currentMonth.slice(0, 4));
  const actualMonths = input.months.filter((month) => {
    if (input.year < currentYear) {
      return true;
    }

    if (input.year > currentYear) {
      return false;
    }

    return month.month <= input.currentMonth;
  });
  const historyMonths = [...(input.priorMonths ?? []), ...input.months];
  const completedActual = historyMonths.filter(
    (month) => month.month < input.currentMonth,
  );
  const baselineSource =
    [...completedActual]
      .reverse()
      .find((month) => month.income !== 0 || month.expense !== 0) ??
    historyMonths.find((month) => month.month === input.currentMonth) ??
    null;
  const baselineRegularBalance = baselineSource
    ? regularBalance(baselineSource)
    : 0;

  const months: ProjectionMonth[] = input.months.map((month) => {
    const isActual =
      input.year < currentYear ||
      (input.year === currentYear && month.month <= input.currentMonth);

    if (isActual) {
      return {
        ...month,
        kind: "actual",
        regularBalance: regularBalance(month),
      };
    }

    return {
      month: month.month,
      income: 0,
      expense: 0,
      balance: baselineRegularBalance,
      bonus: 0,
      kind: "projected",
      regularBalance: baselineRegularBalance,
    };
  });

  const actualBalance = months
    .filter((month) => month.kind === "actual")
    .reduce((sum, month) => sum + month.balance, 0);
  const projectedMonths = months.filter((month) => month.kind === "projected");
  const projectedBalance = projectedMonths.reduce(
    (sum, month) => sum + month.balance,
    0,
  );
  const bonusRecorded = actualMonths.reduce((sum, month) => sum + month.bonus, 0);

  return {
    year: input.year,
    months,
    actualBalance,
    projectedBalance,
    bonusRecorded,
    remainingMonths: projectedMonths.length,
    baselineRegularBalance,
    yearEndBalance: actualBalance + projectedBalance,
  };
}
