import { requireHouseholdMembership } from "@/lib/auth/session";
import { isFinanceBucket } from "@/lib/buckets";
import { createClient } from "@/lib/supabase/server";

import type { CategoryItem } from "@/features/categories/types";

export async function getManagedCategories(): Promise<CategoryItem[]> {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, type, bucket, is_active, sort_order")
    .eq("household_id", membership.household_id)
    .order("type")
    .order("sort_order");

  if (error) {
    throw new Error("Tidak bisa memuat kategori.");
  }

  return (data ?? []).flatMap((row) => {
    if (!isFinanceBucket(row.bucket)) {
      return [];
    }

    return [
      {
        id: row.id,
        name: row.name,
        type: row.type,
        bucket: row.bucket,
        isActive: row.is_active,
        sortOrder: row.sort_order,
      },
    ];
  });
}
