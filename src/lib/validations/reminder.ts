import { z } from "zod";

export const reminderIdSchema = z.uuid("Pengingat tidak valid.");

export const reminderRepeatSchema = z.enum([
  "none",
  "daily",
  "weekly",
  "monthly",
  "yearly",
]);

export const reminderInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul wajib diisi.")
    .max(120, "Judul maksimal 120 karakter."),
  date: z.iso.date("Tanggal tidak valid."),
  time: z.iso.time("Jam tidak valid."),
  repeat: reminderRepeatSchema,
});
