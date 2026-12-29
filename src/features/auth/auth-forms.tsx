"use client";

import Link from "next/link";
import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  forgotPasswordAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
  type AuthActionState,
} from "@/features/auth/actions";

const initialState: AuthActionState = { error: null, success: null };

function Field({
  id,
  label,
  type,
  autoComplete,
}: {
  id: string;
  label: string;
  type: string;
  autoComplete: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        required
        className="h-11"
      />
    </div>
  );
}

function FormMessage({ state }: { state: AuthActionState }) {
  if (state.error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {state.error}
      </p>
    );
  }

  if (state.success) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        {state.success}
      </p>
    );
  }

  return null;
}

export function SignInForm() {
  const [state, action, pending] = useActionState(signInAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field id="email" label="Email" type="email" autoComplete="email" />
      <Field
        id="password"
        label="Kata sandi"
        type="password"
        autoComplete="current-password"
      />
      <FormMessage state={state} />
      <Button type="submit" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Masuk..." : "Masuk"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/lupa-password" className="underline underline-offset-4">
          Lupa kata sandi?
        </Link>
      </p>
      <p className="text-center text-sm text-muted-foreground">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-medium text-foreground underline">
          Daftar
        </Link>
      </p>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUpAction, initialState);

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field id="email" label="Email" type="email" autoComplete="email" />
      <Field
        id="password"
        label="Kata sandi"
        type="password"
        autoComplete="new-password"
      />
      <Field
        id="confirmPassword"
        label="Ulangi kata sandi"
        type="password"
        autoComplete="new-password"
      />
      <FormMessage state={state} />
      <Button type="submit" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Mendaftar..." : "Daftar"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="font-medium text-foreground underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(
    forgotPasswordAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field id="email" label="Email" type="email" autoComplete="email" />
      <FormMessage state={state} />
      <Button type="submit" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim tautan"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        <Link href="/masuk" className="font-medium text-foreground underline">
          Kembali ke masuk
        </Link>
      </p>
    </form>
  );
}

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(
    updatePasswordAction,
    initialState,
  );

  return (
    <form action={action} className="flex flex-col gap-4">
      <Field
        id="password"
        label="Kata sandi baru"
        type="password"
        autoComplete="new-password"
      />
      <Field
        id="confirmPassword"
        label="Ulangi kata sandi baru"
        type="password"
        autoComplete="new-password"
      />
      <FormMessage state={state} />
      <Button type="submit" className="min-h-11 w-full" disabled={pending}>
        {pending ? "Menyimpan..." : "Simpan kata sandi"}
      </Button>
    </form>
  );
}
