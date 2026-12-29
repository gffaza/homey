"use client";

import { useActionState, useState } from "react";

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
import {
  deleteReminderAction,
  saveReminderAction,
  type ReminderActionState,
} from "@/features/reminders/actions";
import type { ReminderDraft } from "@/features/reminders/types";
import type { ReminderRepeat } from "@/lib/reminder-dates";

const initialState: ReminderActionState = { error: null, ok: false };

const repeatOptions: { value: ReminderRepeat; label: string }[] = [
  { value: "none", label: "Sekali" },
  { value: "daily", label: "Setiap hari" },
  { value: "weekly", label: "Setiap minggu" },
  { value: "monthly", label: "Setiap bulan" },
  { value: "yearly", label: "Setiap tahun" },
];

export function ReminderSheet({
  open,
  draft,
  onOpenChange,
}: {
  open: boolean;
  draft: ReminderDraft;
  onOpenChange: (open: boolean) => void;
}) {
  const isEdit = Boolean(draft.id);
  const [title, setTitle] = useState(draft.title);
  const [date, setDate] = useState(draft.date);
  const [time, setTime] = useState(draft.time);
  const [repeat, setRepeat] = useState<ReminderRepeat>(draft.repeat);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saveState, saveAction, savePending] = useActionState(
    async (prev: ReminderActionState, formData: FormData) => {
      const result = await saveReminderAction(prev, formData);
      if (result.ok) {
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    async (prev: ReminderActionState, formData: FormData) => {
      const result = await deleteReminderAction(prev, formData);
      if (result.ok) {
        setConfirmOpen(false);
        onOpenChange(false);
      }
      return result;
    },
    initialState,
  );
  const error = saveState.error ?? deleteState.error;

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
        <DrawerContent className="mx-auto max-h-[92dvh] max-w-[480px]">
          <DrawerHeader className="text-left">
            <DrawerTitle>
              {isEdit ? "Ubah pengingat" : "Tambah pengingat"}
            </DrawerTitle>
            <DrawerDescription>
              Isi judul, tanggal, jam, dan pengulangan.
            </DrawerDescription>
          </DrawerHeader>
          <form action={saveAction} className="flex min-h-0 flex-1 flex-col">
            {draft.id ? <input type="hidden" name="id" value={draft.id} /> : null}
            <input type="hidden" name="repeat" value={repeat} />
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-3">
              <div className="flex shrink-0 flex-col gap-2">
                <Label htmlFor="reminder-title">Judul</Label>
                <Input
                  id="reminder-title"
                  name="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  className="h-11"
                  required
                  maxLength={120}
                />
              </div>
              <div className="grid shrink-0 grid-cols-2 gap-3">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="reminder-date">Tanggal</Label>
                  <Input
                    id="reminder-date"
                    name="date"
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    className="h-11"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="reminder-time">Jam</Label>
                  <Input
                    id="reminder-time"
                    name="time"
                    type="time"
                    value={time}
                    onChange={(event) => setTime(event.target.value)}
                    className="h-11"
                    required
                  />
                </div>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <p className="text-sm font-medium">Pengulangan</p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {repeatOptions.map((option) => (
                    <Button
                      key={option.value}
                      type="button"
                      variant={repeat === option.value ? "default" : "outline"}
                      className="min-h-11 shrink-0"
                      onClick={() => setRepeat(option.value)}
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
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
                disabled={savePending || !title.trim()}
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
            <AlertDialogTitle>Hapus pengingat?</AlertDialogTitle>
            <AlertDialogDescription>
              Pengingat ini akan dihapus dari daftar rumah tangga.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">Batal</AlertDialogCancel>
            <form action={deleteAction}>
              <input type="hidden" name="id" value={draft.id ?? ""} />
              <AlertDialogAction
                type="submit"
                variant="destructive"
                className="min-h-11 w-full"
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
