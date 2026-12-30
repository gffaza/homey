import { z } from "zod";

import {
  MAX_EMERGENCY_TARGET_MONTHS,
  MIN_EMERGENCY_TARGET_MONTHS,
} from "@/lib/emergency";

const amountSchema = z.coerce
  .number()
  .int("Nominal harus rupiah utuh.")
  .min(0, "Nominal tidak boleh negatif.")
  .max(999_999_999_999, "Nominal terlalu besar.");

export const emergencyFundInputSchema = z.object({
  balance: amountSchema,
  targetMonths: z.coerce
    .number()
    .int("Target bulan harus bilangan bulat.")
    .min(MIN_EMERGENCY_TARGET_MONTHS, "Target minimal 3 bulan.")
    .max(MAX_EMERGENCY_TARGET_MONTHS, "Target maksimal 12 bulan."),
});
