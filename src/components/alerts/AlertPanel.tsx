import { useEffect, useState } from "react";
import type { DigestDayGroup } from "../../types/alerts";
import { formatCountdown, isTradingDay, msUntilNextDigest, nowIST } from "../../lib/tradingCalendar";
import { ChevronDownIcon } from "../icons";
import { AlertEmptyState } from "./AlertEmptyState";
import { AlertPanelScreenerCard } from "./AlertPanelScreenerCard";

interface AlertPanelProps {
  loading: boolean;
  dayGroups: DigestDayGroup[];
  badgeCount: number;
  hasSubscriptions: boolean;
  onMinimize: () => void;
  onMarkAllRead: () => void;
  onNavigateToScreener: (screenerId: string) => void;
  onExploreScreeners: () => void;
}

function useFooterStatus() {
  const [now, setNow] = useState(() => nowIST());
  useEffect(() => {
    const interval = window.setInterval(() => setNow(nowIST()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  if (!isTradingDay(now)) return "Markets closed today";
  return `Next update in ${formatCountdown(msUntilNextDigest(now))}`;
}

export function AlertPanel({
  loading,
  dayGroups,
  badgeCount,
  hasSubscriptions,
  onMinimize,
  onMarkAllRead,
  onNavigateToScreener,
  onExploreScreeners,
}: AlertPanelProps) {
  const footerStatus = useFooterStatus();
  let renderedFirstCard = false;

  return (
    <div
      className="fixed bottom-[24px] right-[24px] z-40 flex w-[380px] origin-bottom-right animate-[widget-scale-in_300ms_cubic-bezier(0.32,0.72,0,1)] flex-col overflow-hidden rounded-[24px] border border-border bg-white shadow-[0_8px_32px_rgba(38,49,105,0.10)] max-md:inset-x-0 max-md:bottom-0 max-md:right-auto max-md:w-screen max-md:origin-bottom max-md:animate-[sheet-slide-up_300ms_cubic-bezier(0.32,0.72,0,1)] max-md:rounded-b-none"
      style={{ maxHeight: "min(70vh, 640px)" }}
    >
      <div className="hidden shrink-0 justify-center pt-2.5 max-md:flex">
        <span className="h-1 w-9 rounded-full bg-border" />
      </div>

      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <h2 className="font-heading text-[16px] font-bold text-navy">
          Alerts <span className="text-gold">· {badgeCount}</span>
        </h2>
        <div className="flex items-center gap-3">
          {badgeCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-[13px] font-medium text-gold"
            >
              Mark all read
            </button>
          )}
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize alerts"
            className="flex h-7 w-7 items-center justify-center rounded-full text-navy transition-colors duration-[200ms] ease-out hover:bg-cool"
          >
            <ChevronDownIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 max-md:pb-6">
        {loading ? (
          <div className="py-12 text-center text-[13px] text-alert-muted">Loading alerts…</div>
        ) : dayGroups.length === 0 ? (
          <AlertEmptyState
            hasSubscriptions={hasSubscriptions}
            onExploreScreeners={onExploreScreeners}
          />
        ) : (
          <div className="flex flex-col gap-5">
            {dayGroups.map((group) => (
              <div key={group.digestDate}>
                <p className="mb-2 text-[12px] text-alert-muted">{group.label}</p>
                <div className="flex flex-col gap-2.5">
                  {group.digests.map((digest) => {
                    const isFirstCard = !renderedFirstCard;
                    renderedFirstCard = true;
                    return (
                      <AlertPanelScreenerCard
                        key={digest.digestId}
                        digest={digest}
                        defaultExpanded={isFirstCard}
                        onNavigate={onNavigateToScreener}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-border px-5 py-3">
        <p className="text-[12px] font-medium text-navy">{footerStatus}</p>
        <p className="mt-0.5 text-[12px] text-alert-muted">Alerts clear after 7 days</p>
      </div>
    </div>
  );
}
