"use server";

import { requireHouseholdMembership, requireUserId } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import {
  pushEndpointSchema,
  pushSubscriptionSchema,
} from "@/lib/validations/push";

export type PushActionState = {
  error: string | null;
  ok: boolean;
};

export async function savePushSubscriptionAction(
  subscription: unknown,
): Promise<PushActionState> {
  const membership = await requireHouseholdMembership();
  const userId = await requireUserId();
  const parsed = pushSubscriptionSchema.safeParse(subscription);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Langganan notifikasi tidak valid.",
      ok: false,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      household_id: membership.household_id,
      user_id: userId,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
    },
    { onConflict: "endpoint" },
  );

  if (error) {
    return { error: "Tidak bisa menyimpan langganan notifikasi.", ok: false };
  }

  return { error: null, ok: true };
}

export async function deletePushSubscriptionAction(
  endpoint: unknown,
): Promise<PushActionState> {
  await requireHouseholdMembership();
  const userId = await requireUserId();
  const parsed = pushEndpointSchema.safeParse(endpoint);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Langganan notifikasi tidak valid.",
      ok: false,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("push_subscriptions")
    .delete()
    .eq("user_id", userId)
    .eq("endpoint", parsed.data);

  if (error) {
    return { error: "Tidak bisa menonaktifkan notifikasi.", ok: false };
  }

  return { error: null, ok: true };
}
