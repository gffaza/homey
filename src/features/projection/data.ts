import { requireHouseholdMembership } from "@/lib/auth/session";
import { currentMonthInJakarta } from "@/lib/dates";
import {
  evaluateYearProjection,
  type YearMonthSummary,
  type YearProjection,
} from "@/lib/projection";
import { createClient } from "@/lib/supabase/server";
import { yearlySummarySchema } from "@/lib/validations/projection";

async function loadYearMonths(year: number): Promise<YearMonthSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("yearly_finance_summary", {
    p_year: year,
  });

  if (error) {
    throw new Error("Tidak bisa memuat proyeksi tahunan.");
  }

  const parsed = yearlySummarySchema.safeParse(data);

  if (!parsed.success) {
    throw new Error("Proyeksi tahunan tidak valid.");
  }

  return parsed.data.months;
}

export async function getYearProjection(year: number): Promise<YearProjection> {
  await requireHouseholdMembership();
  const currentMonth = currentMonthInJakarta();
  const currentYear = Number(currentMonth.slice(0, 4));
  const years = new Set<number>([year]);

  if (year >= currentYear) {
    years.add(currentYear);
    if (currentYear > 2000) {
      years.add(currentYear - 1);
    }
  }

  const loaded = await Promise.all(
    [...years].map(async (loadedYear) => ({
      year: loadedYear,
      months: await loadYearMonths(loadedYear),
    })),
  );
  const months = loaded.find((item) => item.year === year)?.months;

  if (!months) {
    throw new Error("Proyeksi tahunan tidak valid.");
  }

  const priorMonths = loaded
    .filter((item) => item.year !== year)
    .flatMap((item) => item.months);

  return evaluateYearProjection({
    year,
    currentMonth,
    months,
    priorMonths,
  });
}
