import { timingSafeEqual } from "node:crypto";

export function isCronAuthorized(
  authorizationHeader: string | null,
  secret: string | undefined,
) {
  if (!secret || !authorizationHeader) {
    return false;
  }

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(authorizationHeader);

  if (expected.length !== actual.length) {
    return false;
  }

  return timingSafeEqual(expected, actual);
}
