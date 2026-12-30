import { requireHouseholdMembership } from "@/lib/auth/session";
import { DEFAULT_ENVELOPE_TEMPLATE } from "@/lib/envelopes";
import { createClient } from "@/lib/supabase/server";

import type { EnvelopeTemplateRecord } from "@/features/envelopes/types";

export async function getEnvelopeTemplate(): Promise<EnvelopeTemplateRecord> {
  const membership = await requireHouseholdMembership();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("envelope_templates")
    .select("living_bps, wants_bps, future_bps")
    .eq("household_id", membership.household_id)
    .maybeSingle();

  if (error) {
    throw new Error("Tidak bisa memuat template amplop.");
  }

  if (!data) {
    return {
      ...DEFAULT_ENVELOPE_TEMPLATE,
      saved: false,
    };
  }

  return {
    livingBps: data.living_bps,
    wantsBps: data.wants_bps,
    futureBps: data.future_bps,
    saved: true,
  };
}
