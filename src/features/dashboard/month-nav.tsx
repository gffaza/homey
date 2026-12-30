"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { formatMonthLabel, shiftMonth } from "@/lib/dates";
import { withDari } from "@/lib/nav";

function MonthNavLinks({
  month,
  basePath,
}: {
  month: string;
  basePath: string;
}) {
  const searchParams = useSearchParams();
  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const dari = searchParams.get("dari");

  return (
    <div className="flex items-center justify-between gap-2">
      <Link
        href={withDari(`${basePath}?bulan=${previous}`, dari)}
        aria-label="Bulan sebelumnya"
        className="flex size-11 items-center justify-center rounded-lg border"
      >
        <ChevronLeft className="size-5" aria-hidden />
      </Link>
      <p className="text-sm font-medium capitalize">{formatMonthLabel(month)}</p>
      <Link
        href={withDari(`${basePath}?bulan=${next}`, dari)}
        aria-label="Bulan berikutnya"
        className="flex size-11 items-center justify-center rounded-lg border"
      >
        <ChevronRight className="size-5" aria-hidden />
      </Link>
    </div>
  );
}

export function MonthNav({
  month,
  basePath = "/",
}: {
  month: string;
  basePath?: string;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-between gap-2">
          <span className="size-11" />
          <p className="text-sm font-medium capitalize">
            {formatMonthLabel(month)}
          </p>
          <span className="size-11" />
        </div>
      }
    >
      <MonthNavLinks month={month} basePath={basePath} />
    </Suspense>
  );
}
