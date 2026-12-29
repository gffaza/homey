import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function getAuthUserId() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims?.sub) {
    return null;
  }

  return data.claims.sub;
}

export async function requireUserId() {
  const userId = await getAuthUserId();

  if (!userId) {
    redirect("/masuk");
  }

  return userId;
}

export async function getCurrentMembership() {
  const userId = await getAuthUserId();

  if (!userId) {
    return null;
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("household_members")
    .select("household_id, role")
    .eq("user_id", userId)
    .maybeSingle();

  return data;
}

export async function requireHouseholdMembership() {
  await requireUserId();
  const membership = await getCurrentMembership();

  if (!membership) {
    redirect("/onboarding");
  }

  return membership;
}
