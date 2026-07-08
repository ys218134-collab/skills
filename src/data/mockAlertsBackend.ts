import type { Screener, ScreenerDigest } from "../types/alerts";
import { dateOnly, nowIST } from "../lib/tradingCalendar";

/**
 * Stands in for a real Supabase client. `useAlertDigests` only talks to this
 * interface, so swapping in `supabase.rpc('get_unseen_digests', ...)` /
 * `supabase.from('user_screener_views').upsert(...)` later is a one-file change.
 *
 * The "server" truth for last_viewed_at lives in localStorage here purely
 * because there is no real backend in this prototype — in production that
 * state is the user_screener_views table, never the client.
 */
export interface AlertsBackend {
  getUnseenDigests(): Promise<ScreenerDigest[]>;
  markScreenerViewed(screenerId: string): Promise<void>;
  markAllViewed(screenerIds: string[]): Promise<void>;
}

const LAST_VIEWED_KEY = "fuzz_mock_last_viewed_v1";

function readLastViewed(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(LAST_VIEWED_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function writeLastViewed(map: Record<string, string>) {
  localStorage.setItem(LAST_VIEWED_KEY, JSON.stringify(map));
}

export const mockScreeners: Screener[] = [
  { id: "scr-52w-high", name: "52-Week High Momentum", curatedBy: "fuzz" },
  { id: "scr-smallcap-value", name: "Smallcap Deep Value", curatedBy: "fuzz" },
  { id: "scr-quality-compounders", name: "Quality Compounders", curatedBy: "you" },
  { id: "scr-high-fii", name: "Rising FII Holding", curatedBy: "you" },
  { id: "scr-debt-free", name: "Debt-Free Midcaps", curatedBy: "fuzz" },
];

export const mockSubscribedScreenerIds = new Set(mockScreeners.map((s) => s.id));

function daysAgoIST(n: number): string {
  const d = nowIST();
  d.setDate(d.getDate() - n);
  return dateOnly(d);
}

function createdAtFor(digestDate: string): string {
  return new Date(`${digestDate}T16:00:00+05:30`).toISOString();
}

interface SeedDigest {
  screenerId: string;
  digestDate: string;
  entered: string[];
  exited: string[];
  churned: string[];
}

const today = dateOnly(nowIST());

const seed: SeedDigest[] = [
  {
    screenerId: "scr-52w-high",
    digestDate: today,
    entered: ["TATAMOTORS", "SIEMENS", "CUMMINSIND", "POLYCAB"],
    exited: ["ESCORTS", "BATAINDIA"],
    churned: [],
  },
  {
    screenerId: "scr-smallcap-value",
    digestDate: today,
    entered: ["KIRLOSENG"],
    exited: [],
    churned: ["ROUTE"],
  },
  {
    // Edge case: 30+ changes — panel must still cap the visible rows at 3.
    screenerId: "scr-quality-compounders",
    digestDate: today,
    entered: Array.from({ length: 18 }, (_, i) => `NEWCO${i + 1}`),
    exited: Array.from({ length: 14 }, (_, i) => `OLDCO${i + 1}`),
    churned: [],
  },
  {
    screenerId: "scr-high-fii",
    digestDate: daysAgoIST(1),
    entered: ["HDFCLIFE"],
    exited: ["ICICIPRULI"],
    churned: [],
  },
  {
    screenerId: "scr-debt-free",
    digestDate: daysAgoIST(3),
    entered: ["PGHH"],
    exited: [],
    churned: [],
  },
];

let extraDigests: SeedDigest[] = [];

function toScreenerDigest(row: SeedDigest, lastViewed: Record<string, string>): ScreenerDigest {
  const screener = mockScreeners.find((s) => s.id === row.screenerId);
  const createdAt = createdAtFor(row.digestDate);
  const lastViewedAt = lastViewed[row.screenerId] ?? null;
  return {
    digestId: `${row.screenerId}-${row.digestDate}`,
    screenerId: row.screenerId,
    screenerName: screener?.name ?? row.screenerId,
    digestDate: row.digestDate,
    entered: row.entered,
    exited: row.exited,
    churned: row.churned,
    createdAt,
    lastViewedAt,
    unseen: lastViewedAt === null || createdAt > lastViewedAt,
  };
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const mockAlertsBackend: AlertsBackend = {
  async getUnseenDigests() {
    const lastViewed = readLastViewed();
    const cutoff = Date.now() - SEVEN_DAYS_MS;
    return [...seed, ...extraDigests]
      .map((row) => toScreenerDigest(row, lastViewed))
      .filter((d) => new Date(d.createdAt).getTime() >= cutoff)
      .filter((d) => mockSubscribedScreenerIds.has(d.screenerId))
      .sort((a, b) => b.digestDate.localeCompare(a.digestDate));
  },

  async markScreenerViewed(screenerId) {
    const map = readLastViewed();
    map[screenerId] = new Date().toISOString();
    writeLastViewed(map);
  },

  async markAllViewed(screenerIds) {
    const map = readLastViewed();
    const now = new Date().toISOString();
    for (const id of screenerIds) map[id] = now;
    writeLastViewed(map);
  },
};

/** Dev-only helper to demo "digest lands mid-session" without waiting for 4 PM. */
export function simulateNewDigestLanding() {
  extraDigests = [
    ...extraDigests,
    {
      screenerId: "scr-debt-free",
      digestDate: today,
      entered: ["VBL"],
      exited: [],
      churned: [],
    },
  ];
}

export function resetSimulatedDigests() {
  extraDigests = [];
}
