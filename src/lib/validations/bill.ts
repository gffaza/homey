import { z } from "zod";

import { dueDateInMonth } from "@/lib/bill-dates";

export const billIdSchema = z.uuid("Tagihan tidak valid.");

export const billInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Nama tagihan wajib diisi.")
      .max(80, "Nama tagihan maksimal 80 karakter."),
    amount: z.coerce
      .number()
      .int("Nominal harus rupiah utuh.")
      .positive("Nominal harus lebih dari 0.")
      .max(999_999_999_999, "Nominal terlalu besar."),
    categoryId: z.uuid("Kategori wajib dipilih."),
    dueDay: z.coerce
      .number()
      .int("Tanggal rutin harus bilangan bulat.")
      .min(1, "Tanggal rutin minimal 1.")
      .max(31, "Tanggal rutin maksimal 31."),
    nextDueDate: z.iso.date("Tanggal jatuh tempo tidak valid."),
  })
  .superRefine((value, ctx) => {
    const expected = dueDateInMonth(value.nextDueDate.slice(0, 7), value.dueDay);

    if (value.nextDueDate !== expected) {
      ctx.addIssue({
        code: "custom",
        path: ["nextDueDate"],
        message:
          "Jatuh tempo harus sesuai tanggal rutin, atau hari terakhir bulan itu.",
      });
    }
  });

export const payBillSchema = z.object({
  id: billIdSchema,
  expectedDueDate: z.iso.date("Tanggal jatuh tempo tidak valid."),
});
