import { z } from "zod";

const amountSchema = z.coerce.number().int();

export const monthlySummarySchema = z.object({
  income: amountSchema,
  expense: amountSchema,
  balance: amountSchema,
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
  amount: amountSchema,
  note: z.string().nullable(),
  recorded_by: z.string(),
});
