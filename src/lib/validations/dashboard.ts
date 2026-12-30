import { z } from "zod";

const amountSchema = z.coerce.number().int();

export const monthlySummarySchema = z.object({
  income: amountSchema,
  expense: amountSchema,
  balance: amountSchema,
  living: amountSchema,
  wants: amountSchema,
  installment: amountSchema,
  saving: amountSchema,
  other: amountSchema,
  consumption: amountSchema,
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      total: amountSchema,
    }),
  ),
});

export const exportRowSchema = z.object({
  occurred_on: z.string(),
  kind: z.enum(["income", "expense"]),
  category_name: z.string(),
  bucket: z.enum(["income", "living", "wants", "installment", "saving", "other"]),
  amount: amountSchema,
  note: z.string().nullable(),
  recorded_by: z.string(),
});
