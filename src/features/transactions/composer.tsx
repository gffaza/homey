"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { TransactionSheet } from "@/features/transactions/transaction-sheet";
import type {
  CategoryOption,
  TransactionDraft,
  TransactionType,
} from "@/features/transactions/types";

type ComposerContextValue = {
  openCreate: () => void;
  openEdit: (draft: TransactionDraft) => void;
};

const ComposerContext = createContext<ComposerContextValue | null>(null);

export function useTransactionComposer() {
  const context = useContext(ComposerContext);

  if (!context) {
    return {
      openCreate() {},
      openEdit() {},
    };
  }

  return context;
}

function defaultCategoryId(
  categories: CategoryOption[],
  type: TransactionType,
  lastCategoryIds: { expense: string | null; income: string | null },
) {
  const active = categories.filter(
    (category) => category.type === type && category.is_active,
  );
  const lastId = lastCategoryIds[type];

  if (lastId && active.some((category) => category.id === lastId)) {
    return lastId;
  }

  return active[0]?.id ?? "";
}

export function TransactionComposer({
  categories,
  lastCategoryIds,
  today,
  children,
}: {
  categories: CategoryOption[];
  lastCategoryIds: { expense: string | null; income: string | null };
  today: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<TransactionDraft | null>(null);
  const [session, setSession] = useState(0);

  const value = useMemo<ComposerContextValue>(
    () => ({
      openCreate() {
        setDraft({
          type: "expense",
          amount: 0,
          categoryId: defaultCategoryId(categories, "expense", lastCategoryIds),
          date: today,
          note: "",
        });
        setSession((value) => value + 1);
        setOpen(true);
      },
      openEdit(nextDraft) {
        setDraft(nextDraft);
        setSession((value) => value + 1);
        setOpen(true);
      },
    }),
    [categories, lastCategoryIds, today],
  );

  return (
    <ComposerContext.Provider value={value}>
      {children}
      {draft ? (
        <TransactionSheet
          key={session}
          open={open}
          draft={draft}
          categories={categories}
          lastCategoryIds={lastCategoryIds}
          today={today}
          onOpenChange={setOpen}
        />
      ) : null}
    </ComposerContext.Provider>
  );
}
