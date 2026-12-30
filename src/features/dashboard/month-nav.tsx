import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { formatMonthLabel, shiftMonth } from "@/lib/dates";

export function MonthNav({
  month,
  basePath = "/",
}: {
  month: string;
  basePath?: string;
}) {
  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);

  return (
    <div className="flex items-center justify-between gap-2">
      <Link
        href={`${basePath}?bulan=${previous}`}
        aria-label="Bulan sebelumnya"
        className="flex size-11 items-center justify-center rounded-lg border"
      >
        <ChevronLeft className="size-5" aria-hidden />
      </Link>
      <p className="text-sm font-medium capitalize">{formatMonthLabel(month)}</p>
      <Link
        href={`${basePath}?bulan=${next}`}
        aria-label="Bulan berikutnya"
        className="flex size-11 items-center justify-center rounded-lg border"
      >
        <ChevronRight className="size-5" aria-hidden />
      </Link>
    </div>
  );
}
