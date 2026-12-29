"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import type { CategoryOption, TransactionType } from "@/features/transactions/types";
import { formatMonthLabel, shiftMonth } from "@/lib/dates";
import { cn } from "@/lib/utils";

const types: { value: "all" | TransactionType; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "expense", label: "Keluar" },
  { value: "income", label: "Masuk" },
];

export function TransactionFilters({
  month,
  categories,
}: {
  month: string;
  categories: CategoryOption[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const type = searchParams.get("jenis") ?? "all";
  const categoryId = searchParams.get("kategori") ?? "all";
  const visibleCategories =
    type === "income" || type === "expense"
      ? categories.filter((category) => category.type === type)
      : categories;

  function update(next: Record<string, string>) {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(next)) {
      if (!value || value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11"
          aria-label="Bulan sebelumnya"
          onClick={() => update({ bulan: shiftMonth(month, -1) })}
        >
          <ChevronLeft className="size-5" aria-hidden />
        </Button>
        <p className="text-sm font-medium capitalize">{formatMonthLabel(month)}</p>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-11"
          aria-label="Bulan berikutnya"
          onClick={() => update({ bulan: shiftMonth(month, 1) })}
        >
          <ChevronRight className="size-5" aria-hidden />
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {types.map((item) => (
          <Button
            key={item.value}
            type="button"
            variant={type === item.value ? "default" : "outline"}
            className="min-h-11"
            onClick={() => update({ jenis: item.value })}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Kategori
        <select
          className={cn(
            "h-11 w-full rounded-lg border border-input bg-background px-3 text-base",
          )}
          value={categoryId}
          onChange={(event) => update({ kategori: event.target.value })}
        >
          <option value="all">Semua kategori</option>
          {visibleCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
              {category.type === "income" ? " · Masuk" : " · Keluar"}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
