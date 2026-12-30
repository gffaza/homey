"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { currentMonthInJakarta, todayInJakarta } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import {
  assetIdSchema,
  assetInputSchema,
  wealthSettingsInputSchema,
} from "@/lib/validations/wealth";

import { getWealthPosition } from "@/features/wealth/data";

export type WealthActionState = {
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

function revalidateWealth() {
  revalidatePath("/", "layout");
  refresh();
}

export async function saveAssetAction(
  _prev: WealthActionState,
  formData: FormData,
): Promise<WealthActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const idValue = readField(formData, "id");
  const parsed = assetInputSchema.safeParse({
    name: readField(formData, "name"),
    kind: readField(formData, "kind"),
    balance: readField(formData, "balance"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();

  if (idValue) {
    const idParsed = assetIdSchema.safeParse(idValue);

    if (!idParsed.success) {
      return { error: firstIssue(idParsed.error), ok: false };
    }

    const { error } = await supabase
      .from("asset_accounts")
      .update({
        name: parsed.data.name,
        kind: parsed.data.kind,
        balance: parsed.data.balance,
      })
      .eq("id", idParsed.data)
      .eq("household_id", membership.household_id);

    if (error) {
      return { error: "Tidak bisa menyimpan akun aset. Coba lagi.", ok: false };
    }
  } else {
    const { error } = await supabase.from("asset_accounts").insert({
      household_id: membership.household_id,
      name: parsed.data.name,
      kind: parsed.data.kind,
      balance: parsed.data.balance,
      created_by: userId,
    });

    if (error) {
      return { error: "Tidak bisa menambah akun aset. Coba lagi.", ok: false };
    }
  }

  revalidateWealth();
  return { error: null, ok: true };
}

export async function setAssetActiveAction(
  _prev: WealthActionState,
  formData: FormData,
): Promise<WealthActionState> {
  const membership = await requireHouseholdMembership();
  const parsed = assetIdSchema.safeParse(readField(formData, "id"));
  const active = readField(formData, "active") === "true";

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("asset_accounts")
    .update({ is_active: active })
    .eq("id", parsed.data)
    .eq("household_id", membership.household_id);

  if (error) {
    return { error: "Tidak bisa mengubah status akun. Coba lagi.", ok: false };
  }

  revalidateWealth();
  return { error: null, ok: true };
}

export async function saveWealthSettingsAction(
  _prev: WealthActionState,
  formData: FormData,
): Promise<WealthActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const parsed = wealthSettingsInputSchema.safeParse({
    includeFixedAssets: readField(formData, "includeFixedAssets"),
    snapshotDay: readField(formData, "snapshotDay"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("wealth_settings").upsert(
    {
      household_id: membership.household_id,
      include_fixed_assets: parsed.data.includeFixedAssets === "true",
      snapshot_day: parsed.data.snapshotDay,
      updated_by: userId,
    },
    { onConflict: "household_id" },
  );

  if (error) {
    return { error: "Tidak bisa menyimpan pengaturan. Coba lagi.", ok: false };
  }

  revalidateWealth();
  return { error: null, ok: true };
}

export async function takeWealthSnapshotAction(): Promise<WealthActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const month = currentMonthInJakarta();
  const today = todayInJakarta();
  const position = await getWealthPosition();

  if (!position.hasAssetRecords) {
    return {
      error: "Isi akun aset atau dana darurat dulu sebelum snapshot.",
      ok: false,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("wealth_snapshots").upsert(
    {
      household_id: membership.household_id,
      month,
      cash_assets: position.cashAssets,
      invest_assets: position.investAssets,
      fixed_assets: position.fixedAssets,
      short_debt: position.shortDebt,
      long_debt: position.longDebt,
      include_fixed_assets: position.includeFixedAssets,
      total_assets: position.totalAssets,
      total_debt: position.totalDebt,
      net_worth: position.netWorth,
      taken_on: today,
      created_by: userId,
    },
    { onConflict: "household_id,month" },
  );

  if (error) {
    return { error: "Tidak bisa menyimpan snapshot. Coba lagi.", ok: false };
  }

  revalidateWealth();
  return { error: null, ok: true };
}
