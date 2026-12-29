"use server";

import { redirect } from "next/navigation";

import { toIndonesianDbError } from "@/lib/auth/errors";
import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { householdNameSchema, inviteCodeSchema } from "@/lib/validations/auth";

export type HouseholdActionState = {
  error: string | null;
  inviteCode: string | null;
};

function firstIssue(error: { issues: { message: string }[] }) {
  return error.issues[0]?.message ?? "Data tidak valid.";
}

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function createInviteCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

export async function createHouseholdAction(
  _prev: HouseholdActionState,
  formData: FormData,
): Promise<HouseholdActionState> {
  await requireUserId();

  const parsed = householdNameSchema.safeParse({
    name: readField(formData, "name"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), inviteCode: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_household", {
    household_name: parsed.data.name,
  });

  if (error) {
    return { error: toIndonesianDbError(error.message), inviteCode: null };
  }

  redirect("/");
}

export async function joinHouseholdAction(
  _prev: HouseholdActionState,
  formData: FormData,
): Promise<HouseholdActionState> {
  await requireUserId();

  const parsed = inviteCodeSchema.safeParse({
    code: readField(formData, "code"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), inviteCode: null };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("accept_household_invite", {
    invite_code: parsed.data.code,
  });

  if (error) {
    return { error: toIndonesianDbError(error.message), inviteCode: null };
  }

  redirect("/");
}

export async function createInviteAction(
  prev: HouseholdActionState,
  formData: FormData,
): Promise<HouseholdActionState> {
  void prev;
  void formData;
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();

  if (membership.role !== "owner") {
    return {
      error: "Hanya pemilik rumah tangga yang bisa membuat undangan.",
      inviteCode: null,
    };
  }

  const supabase = await createClient();

  const { count } = await supabase
    .from("household_members")
    .select("user_id", { count: "exact", head: true })
    .eq("household_id", membership.household_id);

  if ((count ?? 0) >= 2) {
    return {
      error: "Rumah tangga ini sudah penuh.",
      inviteCode: null,
    };
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = createInviteCode();
    const { error } = await supabase.from("invites").insert({
      household_id: membership.household_id,
      code,
      invited_by: userId,
    });

    if (!error) {
      return { error: null, inviteCode: code };
    }

    if (!error.message.toLowerCase().includes("duplicate")) {
      return { error: toIndonesianDbError(error.message), inviteCode: null };
    }
  }

  return {
    error: "Tidak bisa membuat kode undangan. Coba lagi.",
    inviteCode: null,
  };
}
