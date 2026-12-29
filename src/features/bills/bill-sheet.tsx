"use client";

import { useActionState, useMemo, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
  saveBillAction,
  setBillActiveAction,
  type BillActionState,
} from "@/features/bills/actions";
import type { BillCategoryOption, BillDraft } from "@/features/bills/types";
import { dueDateInMonth, dueDateOnOrAfter } from "@/lib/bill-dates";

const initialState: BillActionState = { error: null, ok: false };

const presets = [
  { name: "Listrik", category: "Listrik & Air" },
  { name: "Air", category: "Listrik & Air" },
  { name: "Internet", category: "Internet" },
  { name: "Cicilan", category: "Cicilan" },
  { name: "Sekolah", category: "Pendidikan" },
] as const;

export function BillSheet({
  open,
  draft,
  categories,
  today,
  onOpenChange,
}: {
  open: boolean;
  draft: BillDraft;
  categories: BillCategoryOption[];
  today: string;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(draft.id);
  const [name, setName] = useState(draft.name);
  const [digits, setDigits] = useState(draft.amount > 0 ? String(draft.amount) : "");
  const [categoryId, setCategoryId] = useState(draft.categoryId);
  const [dueDay, setDueDay] = useState(draft.dueDay);
  const [nextDueDate, setNextDueDate] = useState(draft.nextDueDate);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveState, saveAction, savePending] = useActionState(
    async (prev: BillActionState, formData: FormData) => {
      const result = await saveBillAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const [activeState, activeAction, activePending] = useActionState(
    async (prev: BillActionState, formData: FormData) => {
      const result = await setBillActiveAction(prev, formData);
      if (result.ok) {
        setConfirmOpen(false);
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );

  const visibleCategories = useMemo(
    () =>
      categories.filter(
        (category) => category.is_active || category.id === categoryId,
      ),
    [categories, categoryId],
  );
  const amount = digits ? Number(digits) : 0;
  const error = saveState.error ?? activeState.error;

  function applyDueDay(nextDay: number) {
    setDueDay(nextDay);
    setNextDueDate(
      isEdit
        ? dueDateInMonth(nextDueDate.slice(0, 7), nextDay)
        : dueDateOnOrAfter(today, nextDay),
    );
  }

  function applyPreset(presetName: string, categoryName: string) {
    setName(presetName);
    const match = visibleCategories.find(
      (category) => category.name === categoryName,
    );
    if (match) {
      setCategoryId(match.id);
    }
  }

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
        <DrawerContent className="mx-auto max-h-[92dvh] max-w-[480px]">
          <DrawerHeader className="text-left">
            <DrawerTitle>
              {isEdit ? "Ubah tagihan" : "Tambah tagihan"}
            </DrawerTitle>
            <DrawerDescription>
              Isi nama, nominal, tanggal rutin, lalu simpan.
            </DrawerDescription>
          </DrawerHeader>
          <form action={saveAction} className="flex min-h-0 flex-1 flex-col">
            {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
            <input type="hidden" name="amount" value={String(amount)} />
            <input type="hidden" name="categoryId" value={categoryId} />
            <input type="hidden" name="dueDay" value={String(dueDay)} />
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-3">
              {isEdit ? null : (
                <div className="flex shrink-0 gap-2 overflow-x-auto pb-1">
                  {presets.map((preset) => (
                    <Button
                      key={preset.name}
                      type="button"
                      variant={name === preset.name ? "default" : "outline"}
                      className="min-h-11 shrink-0"
                      onClick={() => applyPreset(preset.name, preset.category)}
                    >
                      {preset.name}
                    </Button>
                  ))}
                </div>
              )}
              <div className="flex shrink-0 flex-col gap-2">
                <Label htmlFor="bill-name">Nama</Label>
                <Input
                  id="bill-name"
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-11"
                  required
                  maxLength={80}
                />
              </div>
              <div className="shrink-0">
                <AmountKeypad digits={digits} onChange={setDigits} />
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <p className="text-sm font-medium">Kategori</p>
                <div className="flex shrink-0 gap-2 overflow-x-auto pb-1">
                  {visibleCategories.map((category) => (
                    <Button
                      key={category.id}
                      type="button"
                      variant={category.id === categoryId ? "default" : "outline"}
                      className="min-h-11 shrink-0"
                      onClick={() => setCategoryId(category.id)}
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <Label htmlFor="bill-due-day">Setiap tanggal</Label>
                <select
                  id="bill-due-day"
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base"
                  value={dueDay}
                  onChange={(event) => applyDueDay(Number(event.target.value))}
                >
                  {Array.from({ length: 31 }, (_, index) => index + 1).map(
                    (day) => (
                      <option key={day} value={day}>
                        {day}
                      </option>
                    ),
                  )}
                </select>
                <p className="text-sm text-muted-foreground">
                  Jika bulan lebih pendek, jatuh tempo memakai hari terakhir
                  bulan itu.
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <Label htmlFor="bill-next-due">Jatuh tempo berikutnya</Label>
                <Input
                  id="bill-next-due"
                  name="nextDueDate"
                  type="date"
                  value={nextDueDate}
                  onChange={(event) => setNextDueDate(event.target.value)}
                  className="h-11"
                  required
                />
              </div>
              {error ? (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              ) : null}
            </div>
            <DrawerFooter className="border-t pt-3 pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
              <Button
                type="submit"
                className="min-h-11 w-full"
                disabled={savePending || amount <= 0 || !categoryId || !name.trim()}
              >
                {savePending ? "Menyimpan..." : "Simpan"}
              </Button>
              {isEdit ? (
                <Button
                  type="button"
                  variant={draft.active ? "destructive" : "outline"}
                  className="min-h-11 w-full"
                  onClick={() => setConfirmOpen(true)}
                >
                  {draft.active ? "Nonaktifkan" : "Aktifkan lagi"}
                </Button>
              ) : null}
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {draft.active ? "Nonaktifkan tagihan?" : "Aktifkan tagihan?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {draft.active
                ? "Tagihan tidak muncul di daftar aktif. Riwayat pembayaran tetap ada."
                : "Tagihan akan muncul lagi di daftar bulan berjalan."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">Batal</AlertDialogCancel>
            <form action={activeAction}>
              <input type="hidden" name="id" value={draft.id ?? ""} />
              <input
                type="hidden"
                name="active"
                value={draft.active ? "false" : "true"}
              />
              <AlertDialogAction
                type="submit"
                variant={draft.active ? "destructive" : "default"}
                className="min-h-11 w-full"
                disabled={activePending}
              >
                {activePending
                  ? "Menyimpan..."
                  : draft.active
                    ? "Nonaktifkan"
                    : "Aktifkan"}
              </AlertDialogAction>
            </form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
