export type Variant = "A" | "B" | "C";

export const articleContext = {
  id: "sensex-nifty-rally-52w-highs",
  headline: "Sensex surges 521+ points, Nifty nears 24,400 on strong Q1 updates",
  section: "Equity Markets",
  indices: {
    sensex: { points: 521.16, pct: 0.67, close: 78285.07 },
    nifty: { points: 159.5, pct: 0.66, close: 24430.35 },
  },
  streakSessions: 4,
  marketCapAddedCr: 200000, // ₹2 lakh crore
  totalMarketCapCr: 48200000, // ₹482 lakh crore
  indiaVix: 11.85,
  breadth: {
    advanced: 1578,
    declined: 1769,
    unchanged: 115,
  },
  circuits: {
    week52High: 146,
    week52Low: 41,
    upperCircuit: 114,
    lowerCircuit: 99,
  },
} as const;

export const nudgeCopy = {
  eyebrow: "Screen this rally",
  headline: `${articleContext.circuits.week52High} stocks just hit 52-week highs`,
  body: `${articleContext.circuits.week52High} stocks hit 52-week highs today. Filter them by sector, market cap, and fundamentals.`,
  ctaLabel: "Open screener",
  inlineCtaLabel: "Screen them in fuzz",
  continueLabel: "Continue this analysis in the screener",
  deepLink: `/screener?filter=52w_high&source=article_nudge&article_id=${articleContext.id}`,
  toastMessage: `Opening screener → ${articleContext.circuits.week52High} stocks at 52-week highs`,
  stickyHook: `${articleContext.circuits.week52High} stocks at 52-week highs`,
  stickyCta: "Screen these",
};

export const promptChips = [
  "Which sectors led today's rally?",
  "Show me the stocks at 52-week highs",
  `Is India VIX at ${articleContext.indiaVix} a warning sign?`,
];

export function track(event: string, variant: Variant, meta?: Record<string, unknown>) {
  console.log("track()", { event, variant, ...meta });
}
