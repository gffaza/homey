"use server";

import { revalidatePath } from "next/cache";
import { refresh } from "next/cache";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { percentToBps } from "@/lib/envelopes";
import { createClient } from "@/lib/supabase/server";
import { envelopeTemplateInputSchema } from "@/lib/validations/envelope";

export type EnvelopeActionState = {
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

export async function saveEnvelopeTemplateAction(
  _prev: EnvelopeActionState,
  formData: FormData,
): Promise<EnvelopeActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const parsed = envelopeTemplateInputSchema.safeParse({
    livingPercent: readField(formData, "livingPercent"),
    wantsPercent: readField(formData, "wantsPercent"),
    futurePercent: readField(formData, "futurePercent"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error), ok: false };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("envelope_templates").upsert(
    {
      household_id: membership.household_id,
      living_bps: percentToBps(parsed.data.livingPercent),
      wants_bps: percentToBps(parsed.data.wantsPercent),
      future_bps: percentToBps(parsed.data.futurePercent),
      updated_by: userId,
    },
    { onConflict: "household_id" },
  );

  if (error) {
    return { error: "Tidak bisa menyimpan template amplop. Coba lagi.", ok: false };
  }

  revalidatePath("/", "layout");
  refresh();
  return { error: null, ok: true };
}
