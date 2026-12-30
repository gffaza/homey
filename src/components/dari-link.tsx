"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { withDari } from "@/lib/nav";

function DariLinkInner({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const searchParams = useSearchParams();
  return (
    <Link href={withDari(href, searchParams.get("dari"))} className={className}>
      {children}
    </Link>
  );
}

export function DariLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <Link href={href} className={className}>
          {children}
        </Link>
      }
    >
      <DariLinkInner href={href} className={className}>
        {children}
      </DariLinkInner>
    </Suspense>
  );
}
