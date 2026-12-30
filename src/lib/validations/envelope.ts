import { z } from "zod";

const percentSchema = z.coerce
  .number()
  .int("Persen harus bilangan bulat.")
  .min(0, "Persen tidak boleh negatif.")
  .max(100, "Persen maksimal 100.");

export const envelopeTemplateInputSchema = z
  .object({
    livingPercent: percentSchema,
    wantsPercent: percentSchema,
    futurePercent: percentSchema,
  })
  .superRefine((value, ctx) => {
    const total =
      value.livingPercent + value.wantsPercent + value.futurePercent;

    if (total !== 100) {
      ctx.addIssue({
        code: "custom",
        message: "Jumlah persen kebutuhan, keinginan, dan masa depan harus 100.",
      });
    }
  });
