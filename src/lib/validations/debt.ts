import { z } from "zod";

import { DEBT_TENORS } from "@/lib/wealth";

const moneySchema = z.coerce
  .number()
  .int("Nominal harus rupiah utuh.")
  .max(999_999_999_999, "Nominal terlalu besar.");

export const debtIdSchema = z.uuid("Utang tidak valid.");

export const debtInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama utang wajib diisi.")
    .max(80, "Nama utang maksimal 80 karakter."),
  remainingAmount: moneySchema.min(0, "Sisa utang tidak boleh negatif."),
  monthlyInstallment: z.preprocess(
    (value) => (value === "" || value === null ? null : value),
    z.union([
      z.null(),
      moneySchema.positive("Cicilan bulanan harus lebih dari 0."),
    ]),
  ),
  tenor: z.enum(DEBT_TENORS),
});
