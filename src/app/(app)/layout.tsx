import { Suspense, type ReactNode } from "react";

import { AppShell } from "@/components/app-shell";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { TransactionComposer } from "@/features/transactions/composer";
import {
  getHouseholdCategories,
  getLastCategoryIds,
} from "@/features/transactions/data";
import { requireHouseholdMembership } from "@/lib/auth/session";
import { todayInJakarta } from "@/lib/dates";
import { connection } from "next/server";

async function HouseholdApp({ children }: { children: ReactNode }) {
  await connection();
  await requireHouseholdMembership();
  const [categories, lastCategoryIds] = await Promise.all([
    getHouseholdCategories(),
    getLastCategoryIds(),
  ]);

  return (
    <TransactionComposer
      categories={categories}
      lastCategoryIds={lastCategoryIds}
      today={todayInJakarta()}
    >
      <AppShell>{children}</AppShell>
    </TransactionComposer>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense
      fallback={
        <AppShell>
          <LoadingSkeleton />
        </AppShell>
      }
    >
      <HouseholdApp>{children}</HouseholdApp>
    </Suspense>
  );
}
