"use client";

import { useState } from "react";

import { DariLink } from "@/components/dari-link";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { AssetSheet } from "@/features/wealth/asset-sheet";
import { WealthSettingsForm } from "@/features/wealth/wealth-settings-form";
import type { AssetAccount, AssetDraft, WealthSnapshot } from "@/features/wealth/types";
import { formatMonthLabel, formatShortDate } from "@/lib/dates";
import { formatRupiah } from "@/lib/money";
import {
  assetKindLabel,
  formatSignedBpsPercent,
  netWorthGrowthBps,
  type WealthPosition,
  type WealthSettings,
} from "@/lib/wealth";

function emptyDraft(): AssetDraft {
  return {
    name: "",
    kind: "cash",
    balance: 0,
    isActive: true,
  };
}

function toDraft(account: AssetAccount): AssetDraft {
  return {
    id: account.id,
    name: account.name,
    kind: account.kind,
    balance: account.balance,
    isActive: account.isActive,
  };
}

export function WealthBoard({
  position,
  accounts,
  snapshots,
  settings,
  emergencyBalance,
}: {
  position: WealthPosition;
  accounts: AssetAccount[];
  snapshots: WealthSnapshot[];
  settings: WealthSettings;
  emergencyBalance: number | null;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<AssetDraft | null>(null);
  const [session, setSession] = useState(0);
  const active = accounts.filter((account) => account.isActive);
  const inactive = accounts.filter((account) => !account.isActive);

  function openCreate() {
    setDraft(emptyDraft());
    setSession((value) => value + 1);
    setOpen(true);
  }

  function openEdit(account: AssetAccount) {
    setDraft(toDraft(account));
    setSession((value) => value + 1);
    setOpen(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Kekayaan bersih</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Aset dikurangi utang. Nilai investasi diisi manual.
          </p>
        </div>
        <Button type="button" className="min-h-11" onClick={openCreate}>
          Tambah akun
        </Button>
      </div>

      <section className="rounded-xl border p-4">
        <p className="text-sm text-muted-foreground">Kekayaan bersih</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">
          {position.hasAssetRecords ? formatRupiah(position.netWorth) : "Belum diisi"}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Total aset</p>
            <p className="mt-1 font-semibold">{formatRupiah(position.totalAssets)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total utang</p>
            <p className="mt-1 font-semibold">{formatRupiah(position.totalDebt)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Kas</p>
            <p className="mt-1 font-semibold">{formatRupiah(position.cashAssets)}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Investasi</p>
            <p className="mt-1 font-semibold">
              {formatRupiah(position.investAssets)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {position.includeFixedAssets
            ? `Aset tetap ${formatRupiah(position.fixedAssets)} masuk total.`
            : `Aset tetap ${formatRupiah(position.fixedAssets)} tidak masuk total.`}
        </p>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Akun aset</h2>
        <DariLink
          href="/dana-darurat"
          className="flex min-h-14 items-center justify-between gap-3 rounded-xl border px-3 py-2"
        >
          <span>
            <span className="block font-medium">Dana darurat</span>
            <span className="block text-sm text-muted-foreground">Kas</span>
          </span>
          <span className="text-sm font-semibold">
            {emergencyBalance === null
              ? "Belum diisi"
              : formatRupiah(emergencyBalance)}
          </span>
        </DariLink>
        {active.length === 0 ? (
          <EmptyState
            title="Belum ada akun aset"
            description="Tambah kas, investasi, atau aset tetap. Dana darurat diisi di halaman terpisah."
            action={
              <Button type="button" className="min-h-11" onClick={openCreate}>
                Tambah akun
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {active.map((account) => (
              <li key={account.id}>
                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left"
                  onClick={() => openEdit(account)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{account.name}</span>
                    <span className="block text-sm text-muted-foreground">
                      {assetKindLabel(account.kind)}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold">
                    {formatRupiah(account.balance)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {inactive.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">Nonaktif</h2>
          <ul className="flex flex-col gap-2">
            {inactive.map((account) => (
              <li key={account.id}>
                <button
                  type="button"
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left"
                  onClick={() => openEdit(account)}
                >
                  <span className="min-w-0 truncate font-medium">{account.name}</span>
                  <span className="shrink-0 text-sm text-muted-foreground">
                    {formatRupiah(account.balance)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-xl border p-4">
        <p className="text-sm text-muted-foreground">Utang</p>
        <p className="mt-1 font-semibold">{formatRupiah(position.totalDebt)}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Pendek {formatRupiah(position.shortDebt)} · Panjang{" "}
          {formatRupiah(position.longDebt)}
        </p>
        <DariLink
          href="/utang"
          className="mt-3 flex min-h-11 items-center text-sm font-medium underline"
        >
          Kelola utang
        </DariLink>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Pengaturan dan snapshot</h2>
        <WealthSettingsForm settings={settings} />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">Riwayat</h2>
        <p className="text-sm text-muted-foreground">
          Snapshot menyimpan angka saat disimpan. Nilai sekarang bisa berbeda
          jika saldo berubah.
        </p>
        {snapshots.length === 0 ? (
          <EmptyState
            title="Belum ada snapshot"
            description="Simpan snapshot bulan ini setelah saldo diperbarui."
          />
        ) : (
          <ul className="flex flex-col gap-2">
            {snapshots.map((snapshot, index) => {
              const previous = snapshots[index + 1]?.netWorth ?? null;
              const growth = netWorthGrowthBps(snapshot.netWorth, previous);

              return (
                <li key={snapshot.month} className="rounded-xl border p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium capitalize">
                        {formatMonthLabel(snapshot.month)}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatShortDate(snapshot.takenOn)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">
                      {formatRupiah(snapshot.netWorth)}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {growth === null
                      ? "Pertumbuhan belum tersedia."
                      : `Pertumbuhan ${formatSignedBpsPercent(growth)}.`}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {draft ? (
        <AssetSheet
          key={session}
          open={open}
          draft={draft}
          onOpenChange={setOpen}
        />
      ) : null}
    </div>
  );
}
