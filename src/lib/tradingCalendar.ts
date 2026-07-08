// Client-side mirror of supabase/functions/daily-digest/holidays.ts. Keep the
// two lists in sync — this copy only drives UI copy (countdown, "markets
// closed" footer), never the actual digest computation.
const NSE_HOLIDAYS: Record<string, string[]> = {
  "2026": ["2026-01-26", "2026-08-15", "2026-10-02"],
};

const IST_TIME_ZONE = "Asia/Kolkata";

export function nowIST(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: IST_TIME_ZONE }));
}

export function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function isNseHoliday(date: Date): boolean {
  const iso = dateOnly(date);
  const year = iso.slice(0, 4);
  return (NSE_HOLIDAYS[year] ?? []).includes(iso);
}

export function isTradingDay(date: Date): boolean {
  return !isWeekend(date) && !isNseHoliday(date);
}

const DIGEST_HOUR_IST = 16; // 4:00 PM IST

/** Today's digest drop time in IST, regardless of whether it has passed. */
export function todaysDigestTimeIST(reference: Date = nowIST()): Date {
  const drop = new Date(reference);
  drop.setHours(DIGEST_HOUR_IST, 0, 0, 0);
  return drop;
}

export function hasDigestLandedToday(reference: Date = nowIST()): boolean {
  return isTradingDay(reference) && reference >= todaysDigestTimeIST(reference);
}

/** Milliseconds until the next digest drop; walks forward over non-trading days. */
export function msUntilNextDigest(reference: Date = nowIST()): number {
  const cursor = new Date(reference);
  let drop = todaysDigestTimeIST(cursor);

  if (!isTradingDay(cursor) || cursor >= drop) {
    do {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(0, 0, 0, 0);
    } while (!isTradingDay(cursor));
    drop = todaysDigestTimeIST(cursor);
  }

  return drop.getTime() - reference.getTime();
}

export function formatCountdown(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export function formatDayLabel(digestDate: string, reference: Date = nowIST()): string {
  const today = dateOnly(reference);
  const yesterday = new Date(reference);
  yesterday.setDate(yesterday.getDate() - 1);

  if (digestDate === today) return "Today · 4:00 PM";
  if (digestDate === dateOnly(yesterday)) return "Yesterday";

  const [year, month, day] = digestDate.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
