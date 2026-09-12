/**
 * Voucher utility functions for Itaba.
 */

/** Characters that avoid visual ambiguity (no 0/O, 1/I) — same alphabet as order-number.ts */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Generate a short voucher code.
 *
 * @param prefix  Optional prefix (e.g. "GS"). Defaults to "GS".
 * @returns       e.g. "GS-A3F9X2"
 *
 * @example
 * generateVoucherCode()        // → "GS-K7P3MX"
 * generateVoucherCode("XMAS")  // → "XMAS-Q2R8NV"
 */
export function generateVoucherCode(prefix: string = "GS"): string {
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return `${prefix}-${suffix}`;
}

/**
 * Format a discount amount for German display.
 *
 * @param discount  Positive number (the discount, e.g. 5 for 5 EUR off)
 * @param currency  Currency code (default "EUR")
 * @returns         e.g. "-5,00 EUR"
 *
 * @example
 * formatDiscount(5)           // → "-5,00 EUR"
 * formatDiscount(12.5, "EUR") // → "-12,50 EUR"
 */
export function formatDiscount(discount: number, currency: string = "EUR"): string {
  const formatted = discount.toLocaleString("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `-${formatted} ${currency}`;
}
