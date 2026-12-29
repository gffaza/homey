import { cookies } from "next/headers";

export const PASSWORD_RECOVERY_COOKIE = "homey-password-recovery";
export const PASSWORD_RECOVERY_PATH = "/atur-ulang-password";

const RECOVERY_MAX_AGE_SECONDS = 15 * 60;

function recoveryCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: RECOVERY_MAX_AGE_SECONDS,
  };
}

export function isPasswordRecoveryPath(path: string) {
  return path === PASSWORD_RECOVERY_PATH;
}

export async function hasPasswordRecoverySession() {
  const cookieStore = await cookies();
  return cookieStore.get(PASSWORD_RECOVERY_COOKIE)?.value === "1";
}

export async function markPasswordRecoverySession() {
  const cookieStore = await cookies();
  cookieStore.set(PASSWORD_RECOVERY_COOKIE, "1", recoveryCookieOptions());
}

export async function clearPasswordRecoverySession() {
  const cookieStore = await cookies();
  cookieStore.delete(PASSWORD_RECOVERY_COOKIE);
}
