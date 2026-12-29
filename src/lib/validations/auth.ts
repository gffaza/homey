import { z } from "zod";

export const emailSchema = z.email("Format email tidak valid.");

export const passwordSchema = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter.");

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

export const signUpSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Ulangi kata sandi."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const updatePasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Ulangi kata sandi."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["confirmPassword"],
  });

export const householdNameSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama rumah tangga wajib diisi.")
    .max(80, "Nama rumah tangga maksimal 80 karakter."),
});

export const inviteCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(6, "Kode undangan tidak valid.")
    .max(64, "Kode undangan tidak valid."),
});
