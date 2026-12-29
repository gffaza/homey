import { AuthShell } from "@/components/auth-shell";
import { SignUpForm } from "@/features/auth/auth-forms";

export default function DaftarPage() {
  return (
    <AuthShell
      title="Daftar"
      description="Buat akun dengan email dan kata sandi."
    >
      <SignUpForm />
    </AuthShell>
  );
}
