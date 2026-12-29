import { describe, expect, test } from "vitest";

import {
  isPasswordRecoveryPath,
  PASSWORD_RECOVERY_PATH,
} from "@/lib/auth/recovery";

describe("isPasswordRecoveryPath", () => {
  test("hanya menerima path atur ulang kata sandi", () => {
    expect(isPasswordRecoveryPath(PASSWORD_RECOVERY_PATH)).toBe(true);
    expect(isPasswordRecoveryPath("/")).toBe(false);
    expect(isPasswordRecoveryPath("/atur-ulang-password/lain")).toBe(false);
    expect(isPasswordRecoveryPath("//evil.example")).toBe(false);
  });
});
