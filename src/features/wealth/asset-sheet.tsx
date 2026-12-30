"use client";

import { useActionState, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AmountKeypad } from "@/features/transactions/amount-keypad";
import {
  saveAssetAction,
  setAssetActiveAction,
  type WealthActionState,
} from "@/features/wealth/actions";
import type { AssetDraft } from "@/features/wealth/types";
import { ASSET_KINDS, assetKindLabel } from "@/lib/wealth";
import { cn } from "@/lib/utils";

const initialState: WealthActionState = { error: null, ok: false };

export function AssetSheet({
  open,
  draft,
  onOpenChange,
}: {
  open: boolean;
  draft: AssetDraft;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(draft.id);
  const [name, setName] = useState(draft.name);
  const [kind, setKind] = useState(draft.kind);
  const [digits, setDigits] = useState(
    draft.balance > 0 ? String(draft.balance) : "",
  );
  const [saveState, saveAction, savePending] = useActionState(
    async (prev: WealthActionState, formData: FormData) => {
      const result = await saveAssetAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const [activeState, activeAction, activePending] = useActionState(
    async (prev: WealthActionState, formData: FormData) => {
      const result = await setAssetActiveAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const balance = digits ? Number(digits) : 0;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className="mx-auto max-h-[92dvh] max-w-[480px]">
        <DrawerHeader className="text-left">
          <DrawerTitle>{isEdit ? "Ubah akun aset" : "Tambah akun aset"}</DrawerTitle>
          <DrawerDescription>
            Nilai diisi manual. Homey tidak mengambil harga pasar otomatis.
          </DrawerDescription>
        </DrawerHeader>
        <form action={saveAction} className="flex min-h-0 flex-1 flex-col">
          {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
          <input type="hidden" name="kind" value={kind} />
          <input type="hidden" name="balance" value={String(balance)} />
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor="asset-name">Nama</Label>
              <Input
                id="asset-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11"
                required
                maxLength={80}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {ASSET_KINDS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={cn(
                    "min-h-11 rounded-xl border text-sm font-medium",
                    kind === option && "border-foreground",
                  )}
                  onClick={() => setKind(option)}
                >
                  {assetKindLabel(option)}
                </button>
              ))}
            </div>
            <AmountKeypad digits={digits} onChange={setDigits} />
            {saveState.error ?? activeState.error ? (
              <p className="text-sm text-destructive" role="alert">
                {saveState.error ?? activeState.error}
              </p>
            ) : null}
          </div>
          <DrawerFooter
            className={
              isEdit
                ? "border-t pt-3"
                : "border-t pt-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
            }
          >
            <Button
              type="submit"
              className="min-h-11 w-full"
              disabled={savePending || !name.trim()}
            >
              {savePending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DrawerFooter>
        </form>
        {isEdit ? (
          <form
            action={activeAction}
            className="px-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))]"
          >
            <input type="hidden" name="id" value={draft.id ?? ""} />
            <input
              type="hidden"
              name="active"
              value={draft.isActive ? "false" : "true"}
            />
            <Button
              type="submit"
              variant="outline"
              className="min-h-11 w-full"
              disabled={activePending}
            >
              {activePending
                ? "Menyimpan..."
                : draft.isActive
                  ? "Nonaktifkan"
                  : "Aktifkan lagi"}
            </Button>
          </form>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}
