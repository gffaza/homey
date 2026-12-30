import { z } from "zod";

import { EXPENSE_BUCKETS } from "@/lib/buckets";

export const categoryIdSchema = z.uuid("Kategori tidak valid.");

export const categoryInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Nama kategori wajib diisi.")
      .max(40, "Nama kategori maksimal 40 karakter."),
    type: z.enum(["income", "expense"]),
    bucket: z.enum(["income", ...EXPENSE_BUCKETS]),
  })
  .superRefine((value, ctx) => {
    if (value.type === "income" && value.bucket !== "income") {
      ctx.addIssue({
        code: "custom",
        path: ["bucket"],
        message: "Kategori pemasukan harus memakai kelompok Pemasukan.",
      });
    }

    if (value.type === "expense" && value.bucket === "income") {
      ctx.addIssue({
        code: "custom",
        path: ["bucket"],
        message: "Kategori pengeluaran tidak boleh memakai kelompok Pemasukan.",
      });
    }
  });
