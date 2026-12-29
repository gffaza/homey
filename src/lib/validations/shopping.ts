import { z } from "zod";

export const shoppingIdSchema = z.uuid("Item belanja tidak valid.");

export const shoppingInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama barang wajib diisi.")
    .max(80, "Nama barang maksimal 80 karakter."),
  quantity: z
    .string()
    .trim()
    .max(40, "Jumlah maksimal 40 karakter.")
    .optional()
    .transform((value) => (value ? value : null)),
  note: z
    .string()
    .trim()
    .max(280, "Catatan maksimal 280 karakter.")
    .optional()
    .transform((value) => (value ? value : null)),
});
