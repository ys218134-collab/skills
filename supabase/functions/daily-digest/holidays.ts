// NSE trading holidays. Only fixed-date national holidays are hardcoded here
// since they never move; lunar/festival holidays (Holi, Diwali, Eid, Good
// Friday, etc.) shift every year and must be appended from the official NSE
// holiday circular before each calendar year starts.
//
// Update this list annually: https://www.nseindia.com/resources/exchange-communication-holidays
export const NSE_HOLIDAYS: Record<string, string[]> = {
  "2026": [
    "2026-01-26", // Republic Day
    "2026-08-15", // Independence Day
    "2026-10-02", // Gandhi Jayanti
  ],
};

export function isWeekend(date: Date): boolean {
  const day = date.getUTCDay();
  return day === 0 || day === 6;
}

export function isNseHoliday(date: Date): boolean {
  const iso = date.toISOString().slice(0, 10);
  const year = iso.slice(0, 4);
  return (NSE_HOLIDAYS[year] ?? []).includes(iso);
}

export function isTradingDay(date: Date): boolean {
  return !isWeekend(date) && !isNseHoliday(date);
}
