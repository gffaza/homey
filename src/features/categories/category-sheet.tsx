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
import {
  saveCategoryAction,
  setCategoryActiveAction,
  type CategoryActionState,
} from "@/features/categories/actions";
import type { CategoryDraft } from "@/features/categories/types";
import {
  EXPENSE_BUCKETS,
  bucketLabel,
  defaultBucketForType,
} from "@/lib/buckets";
import { cn } from "@/lib/utils";

const initialState: CategoryActionState = { error: null, ok: false };

export function CategorySheet({
  open,
  draft,
  onOpenChange,
}: {
  open: boolean;
  draft: CategoryDraft;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(draft.id);
  const [name, setName] = useState(draft.name);
  const [type, setType] = useState(draft.type);
  const [bucket, setBucket] = useState(draft.bucket);
  const [saveState, saveAction, savePending] = useActionState(
    async (prev: CategoryActionState, formData: FormData) => {
      const result = await saveCategoryAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const [activeState, activeAction, activePending] = useActionState(
    async (prev: CategoryActionState, formData: FormData) => {
      const result = await setCategoryActiveAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{isEdit ? "Ubah kategori" : "Tambah kategori"}</DrawerTitle>
          <DrawerDescription>
            Kelompok menentukan apakah uang ini kebutuhan, keinginan, cicilan,
            atau tabungan.
          </DrawerDescription>
        </DrawerHeader>
        <form action={saveAction} className="flex flex-col gap-4 px-4">
          {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
          <input type="hidden" name="type" value={type} />
          <input type="hidden" name="bucket" value={bucket} />
          <div className="flex flex-col gap-2">
            <Label htmlFor="category-name">Nama</Label>
            <Input
              id="category-name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-h-11"
              maxLength={40}
            />
          </div>
          {isEdit ? null : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={cn(
                  "min-h-11 rounded-xl border text-sm font-medium",
                  type === "expense" && "border-foreground",
                )}
                onClick={() => {
                  setType("expense");
                  setBucket(defaultBucketForType("expense"));
                }}
              >
                Pengeluaran
              </button>
              <button
                type="button"
                className={cn(
                  "min-h-11 rounded-xl border text-sm font-medium",
                  type === "income" && "border-foreground",
                )}
                onClick={() => {
                  setType("income");
                  setBucket("income");
                }}
              >
                Pemasukan
              </button>
            </div>
          )}
          {type === "expense" ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">Kelompok</p>
              <div className="grid grid-cols-2 gap-2">
                {EXPENSE_BUCKETS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={cn(
                      "min-h-11 rounded-xl border px-3 text-sm font-medium",
                      bucket === item && "border-foreground",
                    )}
                    onClick={() => setBucket(item)}
                  >
                    {bucketLabel(item)}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {saveState.error ? (
            <p className="text-sm text-destructive">{saveState.error}</p>
          ) : null}
          <DrawerFooter className="px-0">
            <Button type="submit" className="min-h-11" disabled={savePending}>
              {savePending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DrawerFooter>
        </form>
        {isEdit ? (
          <form action={activeAction} className="px-4 pb-4">
            <input type="hidden" name="id" value={draft.id} />
            <input
              type="hidden"
              name="active"
              value={draft.isActive ? "false" : "true"}
            />
            {activeState.error ? (
              <p className="mb-2 text-sm text-destructive">{activeState.error}</p>
            ) : null}
            <Button
              type="submit"
              variant="outline"
              className="min-h-11 w-full"
              disabled={activePending}
            >
              {draft.isActive ? "Nonaktifkan" : "Aktifkan lagi"}
            </Button>
          </form>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}
