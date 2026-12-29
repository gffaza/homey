import { AuthShell } from "@/components/auth-shell";
import { ForgotPasswordForm } from "@/features/auth/auth-forms";

export default function LupaPasswordPage() {
  return (
    <AuthShell
      title="Lupa kata sandi"
      description="Masukkan email akun kamu. Kami akan mengirim tautan atur ulang."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
