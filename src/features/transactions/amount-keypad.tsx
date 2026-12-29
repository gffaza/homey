"use client";

import { Delete } from "lucide-react";

import { Button } from "@/components/ui/button";
import { appendAmountDigits, digitsToAmount, formatRupiah } from "@/lib/money";

const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "000", "0", "back"] as const;

export function AmountKeypad({
  digits,
  onChange,
}: {
  digits: string;
  onChange: (digits: string) => void;
}) {
  const amount = digitsToAmount(digits);

  return (
    <div className="flex flex-col gap-3">
      <p
        className="text-center text-3xl font-semibold tracking-tight"
        aria-live="polite"
      >
        {formatRupiah(amount)}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {keys.map((key) => {
          if (key === "back") {
            return (
              <Button
                key={key}
                type="button"
                variant="outline"
                className="min-h-12 text-base"
                aria-label="Hapus angka"
                onClick={() => onChange(digits.slice(0, -1))}
              >
                <Delete className="size-5" aria-hidden />
              </Button>
            );
          }

          return (
            <Button
              key={key}
              type="button"
              variant="outline"
              className="min-h-12 text-lg"
              onClick={() => onChange(appendAmountDigits(digits, key))}
            >
              {key}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
