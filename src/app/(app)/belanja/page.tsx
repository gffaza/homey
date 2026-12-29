import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { getShoppingItems } from "@/features/shopping/data";
import { ShoppingBoard } from "@/features/shopping/shopping-board";

async function BelanjaContent() {
  const items = await getShoppingItems();

  return (
    <div className="px-4 py-4">
      <ShoppingBoard items={items} />
    </div>
  );
}

export default function BelanjaPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <BelanjaContent />
    </Suspense>
  );
}
