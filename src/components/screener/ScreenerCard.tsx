import type { Screener, ScreenerDigest } from "../../types/alerts";
import { BellIcon } from "../icons";

interface ScreenerCardProps {
  screener: Screener;
  todaysDigest: ScreenerDigest | null;
  onClick: () => void;
}

export function ScreenerCard({ screener, todaysDigest, onClick }: ScreenerCardProps) {
  const showEcho = Boolean(todaysDigest?.unseen);
  const enteredCount = todaysDigest?.entered.length ?? 0;
  const exitedCount = todaysDigest?.exited.length ?? 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-start gap-2 rounded-xl border border-border bg-white p-4 text-left transition-shadow duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-[0_8px_32px_rgba(38,49,105,0.10)]"
    >
      <div className="flex w-full items-start justify-between">
        <h3 className="font-heading text-[14.5px] font-semibold text-navy">{screener.name}</h3>
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cool text-gold">
          <BellIcon className="h-4 w-4" />
          {showEcho && (
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-gold" />
          )}
        </span>
      </div>
      {showEcho && (
        <p className="text-[12px] text-alert-muted">
          Updated today · +{enteredCount} / −{exitedCount}
        </p>
      )}
    </button>
  );
}
