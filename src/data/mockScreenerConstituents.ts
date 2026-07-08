export interface ConstituentRow {
  symbol: string;
  price: number;
  changePct: number;
  isNew: boolean;
}

const OTHER_CONSTITUENTS: Record<string, string[]> = {
  "scr-52w-high": ["RELIANCE", "INFY", "HDFCBANK", "LT", "TCS"],
  "scr-smallcap-value": ["KAJARIACER", "GRAPHITE", "VGUARD"],
  "scr-quality-compounders": ["ASIANPAINT", "PIDILITIND", "NESTLEIND"],
  "scr-high-fii": ["BAJFINANCE", "TITAN"],
  "scr-debt-free": ["COLPAL", "GILLETTE", "3MINDIA"],
};

function pseudoHash(input: string): number {
  let hash = 0;
  for (const ch of input) hash = (hash * 31 + ch.charCodeAt(0)) % 100_000;
  return hash;
}

/** Deterministic placeholder market data, keyed off the symbol string. */
export function getConstituents(screenerId: string, enteredToday: string[]): ConstituentRow[] {
  const base = OTHER_CONSTITUENTS[screenerId] ?? [];
  const enteredSet = new Set(enteredToday);
  const symbols = [...enteredToday, ...base.filter((s) => !enteredSet.has(s))];

  return symbols.map((symbol) => {
    const price = Math.round((100 + (pseudoHash(symbol) % 4000) / 10) * 100) / 100;
    const changePct = Math.round(((pseudoHash(`${symbol}-chg`) % 800) / 100 - 4) * 100) / 100;
    return { symbol, price, changePct, isNew: enteredSet.has(symbol) };
  });
}
