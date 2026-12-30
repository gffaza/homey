"use client";

import { useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { CategorySheet } from "@/features/categories/category-sheet";
import type { CategoryDraft, CategoryItem } from "@/features/categories/types";
import { bucketLabel } from "@/lib/buckets";

function emptyDraft(): CategoryDraft {
  return {
    name: "",
    type: "expense",
    bucket: "living",
    isActive: true,
  };
}

function toDraft(category: CategoryItem): CategoryDraft {
  return {
    id: category.id,
    name: category.name,
    type: category.type,
    bucket: category.bucket,
    isActive: category.isActive,
  };
}

function CategoryList({
  title,
  emptyTitle,
  emptyDescription,
  items,
  onEdit,
  onAdd,
}: {
  title: string;
  emptyTitle: string;
  emptyDescription: string;
  items: CategoryItem[];
  onEdit: (category: CategoryItem) => void;
  onAdd: () => void;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      {items.length === 0 ? (
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          action={
            <Button type="button" className="min-h-11" onClick={onAdd}>
              Tambah kategori
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 text-left"
                onClick={() => onEdit(category)}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{category.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {bucketLabel(category.bucket)}
                    {category.isActive ? "" : " · Nonaktif"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CategoriesBoard({ categories }: { categories: CategoryItem[] }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<CategoryDraft | null>(null);
  const [session, setSession] = useState(0);

  function openCreate() {
    setDraft(emptyDraft());
    setSession((value) => value + 1);
    setOpen(true);
  }

  function openEdit(category: CategoryItem) {
    setDraft(toDraft(category));
    setSession((value) => value + 1);
    setOpen(true);
  }

  const income = categories.filter((category) => category.type === "income");
  const expense = categories.filter((category) => category.type === "expense");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Kategori</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Atur nama dan kelompok agar checkup membaca fungsi uang dengan benar.
          </p>
        </div>
        <Button type="button" className="min-h-11" onClick={openCreate}>
          Tambah kategori
        </Button>
      </div>
      <CategoryList
        title="Pengeluaran"
        emptyTitle="Belum ada kategori pengeluaran"
        emptyDescription="Tambah kategori supaya transaksi bisa dikelompokkan."
        items={expense}
        onEdit={openEdit}
        onAdd={openCreate}
      />
      <CategoryList
        title="Pemasukan"
        emptyTitle="Belum ada kategori pemasukan"
        emptyDescription="Tambah kategori gaji, bonus, atau pemasukan lain."
        items={income}
        onEdit={openEdit}
        onAdd={openCreate}
      />
      {draft ? (
        <CategorySheet
          key={session}
          open={open}
          draft={draft}
          onOpenChange={setOpen}
        />
      ) : null}
    </div>
  );
}
