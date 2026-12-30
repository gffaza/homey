import { z } from "zod";

import { ASSET_KINDS } from "@/lib/wealth";

const moneySchema = z.coerce
  .number()
  .int("Nominal harus rupiah utuh.")
  .min(0, "Nominal tidak boleh negatif.")
  .max(999_999_999_999, "Nominal terlalu besar.");

export const assetIdSchema = z.uuid("Akun aset tidak valid.");

export const assetInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama akun wajib diisi.")
    .max(80, "Nama akun maksimal 80 karakter."),
  kind: z.enum(ASSET_KINDS),
  balance: moneySchema,
});

export const wealthSettingsInputSchema = z.object({
  includeFixedAssets: z.enum(["true", "false"]),
  snapshotDay: z.coerce
    .number()
    .int("Tanggal snapshot harus bilangan bulat.")
    .refine((value) => value === 0 || value === 25, "Tanggal snapshot tidak valid."),
});
