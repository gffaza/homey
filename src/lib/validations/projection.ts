import { z } from "zod";

const amountSchema = z.coerce.number().int();

export const yearlySummarySchema = z.object({
  year: z.coerce.number().int(),
  months: z.array(
    z.object({
      month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
      income: amountSchema,
      expense: amountSchema,
      balance: amountSchema,
      bonus: amountSchema,
    }),
  ),
});
