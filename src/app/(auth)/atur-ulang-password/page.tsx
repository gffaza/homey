import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { UpdatePasswordForm } from "@/features/auth/auth-forms";
import { hasPasswordRecoverySession } from "@/lib/auth/recovery";
import { getAuthUserId } from "@/lib/auth/session";

async function ResetPasswordGate() {
  const userId = await getAuthUserId();

  if (!userId) {
    redirect("/masuk");
  }

  if (!(await hasPasswordRecoverySession())) {
    redirect("/");
  }

  return <UpdatePasswordForm />;
}

export default function AturUlangPasswordPage() {
  return (
    <AuthShell
      title="Atur ulang kata sandi"
      description="Buat kata sandi baru untuk akun kamu."
    >
      <Suspense>
        <ResetPasswordGate />
      </Suspense>
    </AuthShell>
  );
}
