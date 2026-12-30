"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  categoryIdSchema,
  categoryInputSchema,
} from "@/lib/validations/category";

export type CategoryActionState = {
  error: string | null;
  ok: boolean;
};

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Data tidak valid.";
}

function revalidateCategories() {
  revalidatePath("/", "layout");
  refresh();
}

export async function saveCategoryAction(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  const membership = await requireHouseholdMembership();
  const idValue = readField(formData, "id");
  const parsed = categoryInputSchema.safeParse({
    name: readField(formData, "name"),
    type: readField(formData, "type"),
    bucket: readField(formData, "bucket"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();

  if (idValue) {
    const idParsed = categoryIdSchema.safeParse(idValue);

    if (!idParsed.success) {
      return { error: firstIssue(idParsed.error), ok: false };
    }

    const { error } = await supabase
      .from("categories")
      .update({
        name: parsed.data.name,
        bucket: parsed.data.bucket,
      })
      .eq("id", idParsed.data)
      .eq("household_id", membership.household_id);

    if (error) {
      if (error.code === "23505") {
        return { error: "Nama kategori itu sudah dipakai.", ok: false };
      }

      return { error: "Tidak bisa menyimpan kategori. Coba lagi.", ok: false };
    }
  } else {
    const { data: last } = await supabase
      .from("categories")
      .select("sort_order")
      .eq("household_id", membership.household_id)
      .eq("type", parsed.data.type)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error } = await supabase.from("categories").insert({
      household_id: membership.household_id,
      name: parsed.data.name,
      type: parsed.data.type,
      bucket: parsed.data.bucket,
      sort_order: (last?.sort_order ?? 0) + 10,
    });

    if (error) {
      if (error.code === "23505") {
        return { error: "Nama kategori itu sudah dipakai.", ok: false };
      }

      return { error: "Tidak bisa menambah kategori. Coba lagi.", ok: false };
    }
  }

  revalidateCategories();
  return { error: null, ok: true };
}

export async function setCategoryActiveAction(
  _prev: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = categoryIdSchema.safeParse(readField(formData, "id"));
  const active = readField(formData, "active") === "true";

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ is_active: active })
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa mengubah status kategori. Coba lagi.", ok: false };
  }

  revalidateCategories();
  return { error: null, ok: true };
}
