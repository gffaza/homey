import { Suspense } from "react";

import { LoadingSkeleton } from "@/components/loading-skeleton";
import { PageBack } from "@/components/page-back";
import { CategoriesBoard } from "@/features/categories/categories-board";
import { getManagedCategories } from "@/features/categories/data";
import { connection } from "next/server";

async function KategoriContent() {
  await connection();
  const categories = await getManagedCategories();

  return (
    <div className="px-4 py-4">
      <PageBack />
      <CategoriesBoard categories={categories} />
    </div>
  );
}

export default function KategoriPage() {
  return (
    <Suspense fallback={<LoadingSkeleton title="Kategori" />}>
      <KategoriContent />
    </Suspense>
  );
}
