import { createHash, randomBytes } from "crypto";

export const AFFILIATE_COOKIE = "blazed_affiliate";
export const VISITOR_COOKIE = "blazed_visitor";
export const SESSION_COOKIE = "blazed_session";

export function slugify(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export function couponFromName(input: string) {
  const base = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 10);
  return `${base || "BLAZED"}5`;
}

export function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function hashWithSecret(value: string) {
  return createHash("sha256")
    .update(`${process.env.AFFILIATE_HASH_SECRET ?? "dev-affiliate-secret"}:${value}`)
    .digest("hex");
}

export function deviceType(userAgent: string) {
  if (/mobile|iphone|android/i.test(userAgent)) return "mobile";
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  return "desktop";
}

export function parseMoney(value: unknown) {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? "0"));
  return Number.isFinite(n) ? n : 0;
}

export function money(value: number) {
  return Math.round(value * 100) / 100;
}

export function publicBaseUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://blazedoutfitters.com").replace(/\/+$/, "");
}

export function escapeHtml(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function affiliateDecisionToken(affiliateId: string) {
  return hashWithSecret(`affiliate-decision:${affiliateId}`);
}

export function verifyAffiliateDecisionToken(affiliateId: string, token: string) {
  return token === affiliateDecisionToken(affiliateId);
}
