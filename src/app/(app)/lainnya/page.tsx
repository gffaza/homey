import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/features/auth/actions";
import { InviteForm } from "@/features/household/invite-form";
import { PushManager } from "@/features/push/push-manager";
import { requireHouseholdMembership } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

const groups = [
  {
    title: "Harian",
    items: [
      { href: "/tagihan", label: "Tagihan rutin" },
      { href: "/belanja", label: "Daftar belanja" },
    ],
  },
  {
    title: "Rencana",
    items: [
      { href: "/checkup", label: "Checkup" },
      { href: "/amplop", label: "Amplop anggaran" },
      { href: "/proyeksi", label: "Proyeksi tahunan" },
    ],
  },
  {
    title: "Kekayaan",
    items: [
      { href: "/dana-darurat", label: "Dana darurat" },
      { href: "/utang", label: "Utang berjalan" },
      { href: "/kekayaan", label: "Kekayaan bersih" },
    ],
  },
  {
    title: "Pengaturan",
    items: [{ href: "/kategori", label: "Kategori" }],
  },
] as const;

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
      {groups.map((group) => (
        <section key={group.title} className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-muted-foreground">
            {group.title}
          </h2>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex min-h-11 items-center justify-between rounded-xl border px-3 text-sm font-medium"
            >
              {item.label}
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          ))}
        </section>
      ))}
      <a
        href="/ekspor"
        className="flex min-h-11 items-center justify-center rounded-xl border px-3 text-sm font-medium"
      >
        Unduh CSV bulan ini
      </a>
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
    <Suspense fallback={<LoadingSkeleton title="Lainnya" />}>
      <LainnyaContent />
    </Suspense>
  );
}
