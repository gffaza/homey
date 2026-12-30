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
  deleteTransactionAction,
  saveTransactionAction,
  type TransactionActionState,
} from "@/features/transactions/actions";
import type {
  CategoryOption,
  TransactionDraft,
  TransactionType,
} from "@/features/transactions/types";
import { bucketLabel } from "@/lib/buckets";
import { cn } from "@/lib/utils";

const initialState: TransactionActionState = { error: null, ok: false };

function pickCategoryId(
  categories: CategoryOption[],
  type: TransactionType,
  lastCategoryIds: { expense: string | null; income: string | null },
  currentId: string,
) {
  const available = categories.filter(
    (category) =>
      category.type === type && (category.is_active || category.id === currentId),
  );

  if (available.some((category) => category.id === currentId)) {
    return currentId;
  }

  const lastId = lastCategoryIds[type];
  if (lastId && available.some((category) => category.id === lastId)) {
    return lastId;
  }

  return available[0]?.id ?? "";
}

export function TransactionSheet({
  open,
  draft,
  categories,
  lastCategoryIds,
  today,
  onOpenChange,
}: {
  open: boolean;
  draft: TransactionDraft;
  categories: CategoryOption[];
  lastCategoryIds: { expense: string | null; income: string | null };
  today: string;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(draft.id);
  const [type, setType] = useState<TransactionType>(draft.type);
  const [digits, setDigits] = useState(draft.amount > 0 ? String(draft.amount) : "");
  const [categoryId, setCategoryId] = useState(draft.categoryId);
  const [date, setDate] = useState(draft.date || today);
  const [note, setNote] = useState(draft.note);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveState, saveAction, savePending] = useActionState(
    async (prev: TransactionActionState, formData: FormData) => {
      const result = await saveTransactionAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    async (prev: TransactionActionState, formData: FormData) => {
      const result = await deleteTransactionAction(prev, formData);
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
        (category) =>
          category.type === type &&
          (category.is_active || category.id === categoryId),
      ),
    [categories, type, categoryId],
  );

  const amount = digits ? Number(digits) : 0;
  const error = saveState.error ?? deleteState.error;

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
        <DrawerContent className="mx-auto max-h-[92dvh] max-w-[480px]">
          <DrawerHeader className="text-left">
            <DrawerTitle>
              {isEdit ? "Ubah transaksi" : "Catat transaksi"}
            </DrawerTitle>
            <DrawerDescription>
              Isi nominal, pilih kategori, lalu simpan.
            </DrawerDescription>
          </DrawerHeader>
          <form action={saveAction} className="flex min-h-0 flex-1 flex-col">
            {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
            <input type="hidden" name="type" value={type} />
            <input type="hidden" name="amount" value={String(amount)} />
            <input type="hidden" name="categoryId" value={categoryId} />
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-3">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={type === "expense" ? "default" : "outline"}
                  className="min-h-11"
                  onClick={() => {
                    setType("expense");
                    setCategoryId(
                      pickCategoryId(
                        categories,
                        "expense",
                        lastCategoryIds,
                        categoryId,
                      ),
                    );
                  }}
                >
                  Pengeluaran
                </Button>
                <Button
                  type="button"
                  variant={type === "income" ? "default" : "outline"}
                  className="min-h-11"
                  onClick={() => {
                    setType("income");
                    setCategoryId(
                      pickCategoryId(
                        categories,
                        "income",
                        lastCategoryIds,
                        categoryId,
                      ),
                    );
                  }}
                >
                  Pemasukan
                </Button>
              </div>
              <AmountKeypad digits={digits} onChange={setDigits} />
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium">Kategori</p>
                <div className="grid grid-cols-2 gap-2">
                  {visibleCategories.map((category) => (
                    <Button
                      key={category.id}
                      type="button"
                      variant={category.id === categoryId ? "default" : "outline"}
                      className="min-h-11"
                      onClick={() => setCategoryId(category.id)}
                    >
                      {category.name}
                    </Button>
                  ))}
                </div>
                {type === "expense" && categoryId ? (
                  <p className="text-sm text-muted-foreground">
                    Kelompok:{" "}
                    {bucketLabel(
                      visibleCategories.find((category) => category.id === categoryId)
                        ?.bucket ?? "other",
                    )}
                  </p>
                ) : null}
              </div>
              <div className="grid grid-cols-1 gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="transaction-date">Tanggal</Label>
                  <Input
                    id="transaction-date"
                    name="date"
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="h-11"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="transaction-note">Catatan</Label>
                  <Input
                    id="transaction-note"
                    name="note"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    maxLength={280}
                    placeholder="Opsional"
                    className="h-11"
                  />
                </div>
              </div>
              {amount <= 0 ? (
                <p className="text-sm text-muted-foreground">
                  Isi nominal dulu, lalu simpan.
                </p>
              ) : null}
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
                disabled={savePending || amount <= 0 || !categoryId}
              >
                {savePending ? "Menyimpan..." : "Simpan"}
              </Button>
              {isEdit ? (
                <Button
                  type="button"
                  variant="destructive"
                  className="min-h-11 w-full"
                  onClick={() => setConfirmOpen(true)}
                >
                  Hapus
                </Button>
              ) : null}
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus transaksi?</AlertDialogTitle>
            <AlertDialogDescription>
              Transaksi ini akan dihapus dari catatan rumah tangga.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">Batal</AlertDialogCancel>
            <form action={deleteAction}>
              <input type="hidden" name="id" value={draft.id ?? ""} />
              <AlertDialogAction
                type="submit"
                variant="destructive"
                className={cn("min-h-11 w-full")}
                disabled={deletePending}
              >
                {deletePending ? "Menghapus..." : "Hapus"}
              </AlertDialogAction>
            </form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
