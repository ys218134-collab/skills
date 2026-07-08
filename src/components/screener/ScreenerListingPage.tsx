import { useState } from "react";
import { mockScreeners } from "../../data/mockAlertsBackend";
import type { ScreenerDigest } from "../../types/alerts";
import { dateOnly, nowIST } from "../../lib/tradingCalendar";
import { ScreenerCard } from "./ScreenerCard";

interface ScreenerListingPageProps {
  digests: ScreenerDigest[];
  onOpenScreener: (screenerId: string) => void;
}

type Tab = "fuzz" | "you";

export function ScreenerListingPage({ digests, onOpenScreener }: ScreenerListingPageProps) {
  const [tab, setTab] = useState<Tab>("fuzz");
  const today = dateOnly(nowIST());
  const screeners = mockScreeners.filter((s) => s.curatedBy === tab);

  return (
    <div className="mx-auto max-w-[880px] px-4 py-8 lg:px-8">
      <h1 className="font-heading text-[24px] font-bold text-navy">Screeners</h1>

      <div className="mt-4 inline-flex gap-1 rounded-full border border-border bg-white p-1">
        {(["fuzz", "you"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-[200ms] ease-out ${
              tab === t ? "bg-navy text-white" : "text-alert-muted hover:text-navy"
            }`}
          >
            {t === "fuzz" ? "Curated by fuzz" : "Curated by you"}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {screeners.map((screener) => {
          const todaysDigest =
            digests.find((d) => d.screenerId === screener.id && d.digestDate === today) ?? null;
          return (
            <ScreenerCard
              key={screener.id}
              screener={screener}
              todaysDigest={todaysDigest}
              onClick={() => onOpenScreener(screener.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
