import { Suspense } from "react";
import Link from "next/link";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions";
import { InviteForm } from "@/features/household/invite-form";
import { PushManager } from "@/features/push/push-manager";
import { requireHouseholdMembership } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

async function LainnyaContent() {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data: household } = await supabase
    .from("households")
    .select("name")
    .eq("id", membership.household_id)
    .maybeSingle();

  return (
    <div className="flex flex-col gap-6 px-4 py-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Lainnya</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {household?.name ?? "Rumah tangga"}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Link
          href="/tagihan"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Tagihan rutin
        </Link>
        <Link
          href="/belanja"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Daftar belanja
        </Link>
        <Link
          href="/kategori"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Kategori
        </Link>
        <Link
          href="/checkup"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Checkup
        </Link>
        <Link
          href="/amplop"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Amplop anggaran
        </Link>
        <Link
          href="/dana-darurat"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Dana darurat
        </Link>
        <Link
          href="/utang"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Utang berjalan
        </Link>
        <Link
          href="/kekayaan"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Kekayaan bersih
        </Link>
        <Link
          href="/proyeksi"
          className="flex min-h-11 items-center rounded-xl border px-3 text-sm font-medium"
        >
          Proyeksi tahunan
        </Link>
      </div>
      <PushManager />
      {membership.role === "owner" ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold">Undang pasangan</h2>
          <InviteForm />
        </section>
      ) : (
        <p className="text-sm text-muted-foreground">
          Minta pemilik rumah tangga membuat kode undangan jika perlu menambah
          anggota.
        </p>
      )}
      <form action={signOutAction}>
        <Button type="submit" variant="outline" className="min-h-11 w-full">
          Keluar
        </Button>
      </form>
    </div>
  );
}

export default function LainnyaPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <LainnyaContent />
    </Suspense>
  );
}
