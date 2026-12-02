import { createHmac, timingSafeEqual } from "node:crypto";

export const WEIHNACHTSGESCHENKE_COOKIE = "blazed_weihnachtsgeschenke_access";
const ACCESS_SCOPE = "weihnachtsgeschenke-v1";

export function accessToken(password: string): string {
  return createHmac("sha256", password).update(ACCESS_SCOPE).digest("hex");
}

export function hasGiftGuideAccess(cookieValue: string | undefined): boolean {
  const configured = process.env.WEIHNACHTSGESCHENKE_PASSWORD;
  if (!configured || !cookieValue) return false;
  const actual = Buffer.from(cookieValue);
  const expected = Buffer.from(accessToken(configured));
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
