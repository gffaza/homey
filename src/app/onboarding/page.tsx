import { Suspense } from "react";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth-shell";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions";
import {
  CreateHouseholdForm,
  JoinHouseholdForm,
} from "@/features/household/onboarding-forms";
import { getCurrentMembership, requireUserId } from "@/lib/auth/session";

async function OnboardingContent() {
  await requireUserId();
  const membership = await getCurrentMembership();

  if (membership) {
    redirect("/");
  }

  return (
    <div className="flex flex-col gap-8">
      <CreateHouseholdForm />
      <div className="border-t pt-6">
        <JoinHouseholdForm />
      </div>
      <form action={signOutAction}>
        <Button type="submit" variant="ghost" className="min-h-11 w-full">
          Keluar
        </Button>
      </form>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <AuthShell
      title="Rumah tangga"
      description="Buat rumah tangga baru, atau gabung dengan kode undangan dari pasangan."
    >
      <Suspense>
        <OnboardingContent />
      </Suspense>
    </AuthShell>
  );
}
