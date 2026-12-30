import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export function PageBack({ href = "/lainnya" }: { href?: string }) {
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
