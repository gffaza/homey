import { z } from "zod";

export const transactionTypeSchema = z.enum(["income", "expense"]);

export const transactionInputSchema = z.object({
  type: transactionTypeSchema,
  amount: z.coerce
    .number()
    .int("Nominal harus rupiah utuh.")
    .positive("Nominal harus lebih dari 0.")
    .max(999_999_999_999, "Nominal terlalu besar."),
  categoryId: z.uuid("Kategori wajib dipilih."),
  date: z.iso.date("Tanggal tidak valid."),
  note: z
    .string()
    .trim()
    .max(280, "Catatan maksimal 280 karakter.")
    .optional()
    .transform((value) => (value ? value : null)),
});

export const transactionIdSchema = z.uuid("Transaksi tidak valid.");
