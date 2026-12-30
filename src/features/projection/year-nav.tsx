"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { withDari } from "@/lib/nav";

function YearNavLinks({ year }: { year: number }) {
  const searchParams = useSearchParams();
  const previous = year > 2000 ? year - 1 : null;
  const next = year < 2100 ? year + 1 : null;
  const dari = searchParams.get("dari");

  return (
    <div className="flex items-center justify-between gap-2">
      {previous ? (
        <Link
          href={withDari(`/proyeksi?tahun=${previous}`, dari)}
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
          href={withDari(`/proyeksi?tahun=${next}`, dari)}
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

export function YearNav({ year }: { year: number }) {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-between gap-2">
          <span className="size-11" />
          <p className="text-sm font-medium">{year}</p>
          <span className="size-11" />
        </div>
      }
    >
      <YearNavLinks year={year} />
    </Suspense>
  );
}
