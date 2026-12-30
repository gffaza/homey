import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function YearNav({ year }: { year: number }) {
  const previous = year > 2000 ? year - 1 : null;
  const next = year < 2100 ? year + 1 : null;

  return (
    <div className="flex items-center justify-between gap-2">
      {previous ? (
        <Link
          href={`/proyeksi?tahun=${previous}`}
          aria-label="Tahun sebelumnya"
          className="flex size-11 items-center justify-center rounded-lg border"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
      ) : (
        <span className="size-11" />
      )}
      <p className="text-sm font-medium">{year}</p>
      {next ? (
        <Link
          href={`/proyeksi?tahun=${next}`}
          aria-label="Tahun berikutnya"
          className="flex size-11 items-center justify-center rounded-lg border"
        >
          <ChevronRight className="size-5" aria-hidden />
        </Link>
      ) : (
        <span className="size-11" />
      )}
    </div>
  );
}
