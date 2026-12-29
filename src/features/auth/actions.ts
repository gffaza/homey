"use server";

import { redirect } from "next/navigation";

import { toIndonesianAuthError } from "@/lib/auth/errors";
import {
  clearPasswordRecoverySession,
  hasPasswordRecoverySession,
} from "@/lib/auth/recovery";
import { getSiteUrl } from "@/lib/auth/site-url";
import { createClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "@/lib/validations/auth";

export type AuthActionState = {
  error: string | null;
  success: string | null;
};

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Data tidak valid.";
}

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function redirectAfterAuth(): Promise<never> {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (!userId) {
    redirect("/masuk");
  }

  const { data: membership } = await supabase
    .from("household_members")
    .select("household_id")
    .eq("user_id", userId)
    .maybeSingle();

  redirect(membership ? "/" : "/onboarding");
}

export async function signInAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signInSchema.safeParse({
    email: readField(formData, "email"),
    password: readField(formData, "password"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), success: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: toIndonesianAuthError(error.message), success: null };
  }

  return redirectAfterAuth();
}

export async function signUpAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = signUpSchema.safeParse({
    email: readField(formData, "email"),
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), success: null };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: toIndonesianAuthError(error.message), success: null };
  }

  if (!data.session) {
    return {
      error: null,
      success: "Akun dibuat. Cek email untuk konfirmasi, lalu masuk.",
    };
  }

  redirect("/onboarding");
}

export async function forgotPasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: readField(formData, "email"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), success: null };
  }

  const supabase = await createClient();
  const siteUrl = getSiteUrl();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/callback?next=/atur-ulang-password`,
  });

  if (error) {
    return { error: toIndonesianAuthError(error.message), success: null };
  }

  return {
    error: null,
    success:
      "Jika email terdaftar, kami sudah mengirim tautan untuk mengatur ulang kata sandi.",
  };
}

export async function updatePasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = updatePasswordSchema.safeParse({
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), success: null };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims?.sub) {
    return {
      error: "Tautan atur ulang tidak valid atau sudah kedaluwarsa.",
      success: null,
    };
  }

  if (!(await hasPasswordRecoverySession())) {
    return {
      error: "Tautan atur ulang tidak valid atau sudah kedaluwarsa.",
      success: null,
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: toIndonesianAuthError(error.message), success: null };
  }

  await clearPasswordRecoverySession();
  return redirectAfterAuth();
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  await clearPasswordRecoverySession();
  redirect("/masuk");
}
