import { Suspense } from "react";

import { AuthShell } from "@/components/auth-shell";
import { SignInForm } from "@/features/auth/auth-forms";

async function CallbackError({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const params = await searchParams;

  if (params.error !== "tautan") {
    return null;
  }

  return (
    <p className="mb-4 text-sm text-destructive" role="alert">
      Tautan atur ulang tidak valid atau sudah kedaluwarsa.
    </p>
  );
}

export default function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  return (
    <AuthShell
      title="Masuk"
      description="Masuk untuk mengelola keuangan rumah tangga."
    >
      <Suspense>
        <CallbackError searchParams={searchParams} />
      </Suspense>
      <SignInForm />
    </AuthShell>
  );
}
