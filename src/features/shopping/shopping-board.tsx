"use client";

import { useActionState, useRef, useState } from "react";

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
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  addShoppingItemAction,
  clearPurchasedShoppingItemsAction,
  deleteShoppingItemAction,
  toggleShoppingItemAction,
  type ShoppingActionState,
} from "@/features/shopping/actions";
import type { ShoppingItem } from "@/features/shopping/types";
import { cn } from "@/lib/utils";

const initialState: ShoppingActionState = { error: null, ok: false };

export function ShoppingBoard({ items }: { items: ShoppingItem[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [addState, addAction, addPending] = useActionState(
    async (prev: ShoppingActionState, formData: FormData) => {
      const result = await addShoppingItemAction(prev, formData);
      if (result.ok) {
        formRef.current?.reset();
        setShowDetails(false);
      }
      return result;
    },
    initialState,
  );
  const [toggleState, toggleAction] = useActionState(
    toggleShoppingItemAction,
    initialState,
  );
  const [deleteState, deleteAction] = useActionState(
    deleteShoppingItemAction,
    initialState,
  );
  const [clearState, clearAction, clearPending] = useActionState(
    async (prev: ShoppingActionState, formData: FormData) => {
      const result = await clearPurchasedShoppingItemsAction(prev, formData);
      if (result.ok) {
        setConfirmOpen(false);
      }
      return result;
    },
    initialState,
  );

  const pendingItems = items.filter((item) => !item.isPurchased);
  const purchasedItems = items.filter((item) => item.isPurchased);
  const error =
    addState.error ??
    toggleState.error ??
    deleteState.error ??
    clearState.error;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Daftar belanja</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Satu daftar bersama untuk rumah tangga.
        </p>
      </div>

      <form ref={formRef} action={addAction} className="flex flex-col gap-3">
        <Input
          name="name"
          placeholder="Tambah barang"
          className="h-11"
          required
          maxLength={80}
          autoComplete="off"
        />
        {showDetails ? (
          <div className="grid grid-cols-2 gap-3">
            <Input
              name="quantity"
              placeholder="Jumlah (opsional)"
              className="h-11"
              maxLength={40}
            />
            <Input
              name="note"
              placeholder="Catatan (opsional)"
              className="h-11"
              maxLength={280}
            />
          </div>
        ) : (
          <button
            type="button"
            className="flex min-h-11 items-center text-sm font-medium"
            onClick={() => setShowDetails(true)}
          >
            Tambah jumlah atau catatan
          </button>
        )}
        <Button type="submit" className="min-h-11 w-full" disabled={addPending}>
          {addPending ? "Menambah..." : "Tambah barang"}
        </Button>
      </form>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {items.length === 0 ? (
        <EmptyState
          title="Daftar masih kosong"
          description="Ketik nama barang, lalu tambah. Jumlah dan catatan bisa diisi belakangan."
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {pendingItems.map((item) => (
              <ShoppingRow
                key={item.id}
                item={item}
                toggleAction={toggleAction}
                deleteAction={deleteAction}
              />
            ))}
          </ul>
          {purchasedItems.length > 0 ? (
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-medium text-muted-foreground">
                  Sudah dibeli
                </h2>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={() => setConfirmOpen(true)}
                >
                  Hapus yang sudah dibeli
                </Button>
              </div>
              <ul className="flex flex-col gap-2">
                {purchasedItems.map((item) => (
                  <ShoppingRow
                    key={item.id}
                    item={item}
                    toggleAction={toggleAction}
                    deleteAction={deleteAction}
                  />
                ))}
              </ul>
            </section>
          ) : null}
        </>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus yang sudah dibeli?</AlertDialogTitle>
            <AlertDialogDescription>
              Semua barang yang sudah dicentang akan dihapus dari daftar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">Batal</AlertDialogCancel>
            <form action={clearAction}>
              <AlertDialogAction
                type="submit"
                variant="destructive"
                className="min-h-11 w-full"
                disabled={clearPending}
              >
                {clearPending ? "Menghapus..." : "Hapus"}
              </AlertDialogAction>
            </form>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ShoppingRow({
  item,
  toggleAction,
  deleteAction,
}: {
  item: ShoppingItem;
  toggleAction: (formData: FormData) => void;
  deleteAction: (formData: FormData) => void;
}) {
  return (
    <li className="flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2">
      <form action={toggleAction} className="flex min-h-11 min-w-0 flex-1 items-center gap-3">
        <input type="hidden" name="id" value={item.id} />
        <input
          type="hidden"
          name="isPurchased"
          value={item.isPurchased ? "false" : "true"}
        />
        <button
          type="submit"
          aria-pressed={item.isPurchased}
          aria-label={
            item.isPurchased
              ? `Tandai ${item.name} belum dibeli`
              : `Tandai ${item.name} sudah dibeli`
          }
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-lg border",
            item.isPurchased && "bg-primary text-primary-foreground",
          )}
        >
          {item.isPurchased ? "✓" : ""}
        </button>
        <span className="min-w-0">
          <span
            className={cn(
              "block truncate font-medium",
              item.isPurchased && "text-muted-foreground line-through",
            )}
          >
            {item.name}
          </span>
          {item.quantity || item.note ? (
            <span className="block truncate text-sm text-muted-foreground">
              {[item.quantity, item.note].filter(Boolean).join(" · ")}
            </span>
          ) : null}
        </span>
      </form>
      <form action={deleteAction}>
        <input type="hidden" name="id" value={item.id} />
        <Button type="submit" variant="ghost" className="min-h-11 px-3">
          Hapus
        </Button>
      </form>
    </li>
  );
}
