export interface Screener {
  id: string;
  name: string;
  curatedBy: "fuzz" | "you";
}

/** Mirrors the row shape returned by the get_unseen_digests RPC. */
export interface ScreenerDigest {
  digestId: string;
  screenerId: string;
  screenerName: string;
  digestDate: string; // YYYY-MM-DD
  entered: string[];
  exited: string[];
  churned: string[];
  createdAt: string; // ISO timestamp
  lastViewedAt: string | null;
  unseen: boolean;
}

export interface DigestDayGroup {
  digestDate: string;
  label: string;
  digests: ScreenerDigest[];
}
