import { addDays, differenceInCalendarDays, format, parseISO, subDays } from "date-fns";

/**
 * Fixed demo baseline "today": 29 November 2026.
 * Never call real new Date() for business logic anywhere in CAMPUSBRIDGE.
 */
export const INITIAL_DEMO_DATE = "2026-11-29";

export function parseDemoDate(isoDate: string): Date {
  return parseISO(isoDate);
}

export function formatDemoDate(isoDate: string, pattern = "d MMM yyyy"): string {
  return format(parseISO(isoDate), pattern);
}

export function addDemoDays(isoDate: string, days: number): string {
  return format(addDays(parseISO(isoDate), days), "yyyy-MM-dd");
}

export function subDemoDays(isoDate: string, days: number): string {
  return format(subDays(parseISO(isoDate), days), "yyyy-MM-dd");
}

export function daysUntil(targetIsoDate: string, currentIsoDate: string): number {
  return differenceInCalendarDays(parseISO(targetIsoDate), parseISO(currentIsoDate));
}

export function isExpiringSoon(
  expiresAt: string | null,
  currentIsoDate: string,
  thresholdDays = 120
): { expired: boolean; expiringSoon: boolean; daysRemaining: number | null } {
  if (!expiresAt) {
    return { expired: false, expiringSoon: false, daysRemaining: null };
  }
  const daysRemaining = daysUntil(expiresAt, currentIsoDate);
  return {
    expired: daysRemaining < 0,
    expiringSoon: daysRemaining >= 0 && daysRemaining <= thresholdDays,
    daysRemaining,
  };
}
