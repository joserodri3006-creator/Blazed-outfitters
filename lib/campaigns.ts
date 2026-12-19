/** Shared time windows for storefront campaign UI. */
export const BLACK_WEEK_START = Date.UTC(2026, 10, 22, 23, 0, 0);
export const BLACK_WEEK_END = Date.UTC(2026, 10, 29, 23, 0, 0);

export function isBlackWeekActive(now = Date.now()): boolean {
  return now >= BLACK_WEEK_START && now < BLACK_WEEK_END;
}