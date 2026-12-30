"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  saveWealthSettingsAction,
  takeWealthSnapshotAction,
  type WealthActionState,
} from "@/features/wealth/actions";
import type { WealthSettings } from "@/lib/wealth";
import { cn } from "@/lib/utils";

const initialState: WealthActionState = { error: null, ok: false };

export function WealthSettingsForm({
  settings,
}: {
  settings: WealthSettings;
}) {
  const [includeFixedAssets, setIncludeFixedAssets] = useState(
    settings.includeFixedAssets,
  );
  const [snapshotDay, setSnapshotDay] = useState(settings.snapshotDay);
  const [settingsState, settingsAction, settingsPending] = useActionState(
    saveWealthSettingsAction,
    initialState,
  );
  const [snapshotState, snapshotAction, snapshotPending] = useActionState(
    takeWealthSnapshotAction,
    initialState,
  );

  return (
    <div className="flex flex-col gap-4">
      <form action={settingsAction} className="flex flex-col gap-4">
        <input
          type="hidden"
          name="includeFixedAssets"
          value={includeFixedAssets ? "true" : "false"}
        />
        <input type="hidden" name="snapshotDay" value={String(snapshotDay)} />
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Aset tetap dalam total</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={cn(
                "min-h-11 rounded-xl border text-sm font-medium",
                includeFixedAssets && "border-foreground",
              )}
              onClick={() => setIncludeFixedAssets(true)}
            >
              Dimasukkan
            </button>
            <button
              type="button"
              className={cn(
                "min-h-11 rounded-xl border text-sm font-medium",
                !includeFixedAssets && "border-foreground",
              )}
              onClick={() => setIncludeFixedAssets(false)}
            >
              Dikeluarkan
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">Tanggal snapshot</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={cn(
                "min-h-11 rounded-xl border text-sm font-medium",
                snapshotDay === 25 && "border-foreground",
              )}
              onClick={() => setSnapshotDay(25)}
            >
              Tanggal 25
            </button>
            <button
              type="button"
              className={cn(
                "min-h-11 rounded-xl border text-sm font-medium",
                snapshotDay === 0 && "border-foreground",
              )}
              onClick={() => setSnapshotDay(0)}
            >
              Akhir bulan
            </button>
          </div>
        </div>
        {settingsState.error ? (
          <p className="text-sm text-destructive" role="alert">
            {settingsState.error}
          </p>
        ) : null}
        {settingsState.ok ? (
          <p className="text-sm text-muted-foreground">Pengaturan tersimpan.</p>
        ) : null}
        <Button type="submit" className="min-h-11" disabled={settingsPending}>
          {settingsPending ? "Menyimpan..." : "Simpan pengaturan"}
        </Button>
      </form>

      <form action={snapshotAction} className="flex flex-col gap-2">
        {snapshotState.error ? (
          <p className="text-sm text-destructive" role="alert">
            {snapshotState.error}
          </p>
        ) : null}
        {snapshotState.ok ? (
          <p className="text-sm text-muted-foreground">
            Snapshot bulan ini tersimpan.
          </p>
        ) : null}
        <Button
          type="submit"
          variant="outline"
          className="min-h-11"
          disabled={snapshotPending}
        >
          {snapshotPending ? "Menyimpan..." : "Simpan snapshot bulan ini"}
        </Button>
      </form>
    </div>
  );
}
