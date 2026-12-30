"use client";

import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { resolveReturnPath } from "@/lib/nav";

function PageBackLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-medium"
    >
      <ChevronLeft className="size-5" aria-hidden />
      Kembali
    </Link>
  );
}

function PageBackFromParams() {
  const searchParams = useSearchParams();
  return <PageBackLink href={resolveReturnPath(searchParams.get("dari"))} />;
}

export function PageBack() {
  return (
    <Suspense fallback={<PageBackLink href="/lainnya" />}>
      <PageBackFromParams />
    </Suspense>
  );
}
