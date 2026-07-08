import { BellIcon, CloseIcon } from "../icons";
import type { DigestDayGroup } from "../../types/alerts";
import { dateOnly, nowIST } from "../../lib/tradingCalendar";

interface AlertPillProps {
  dayGroups: DigestDayGroup[];
  onView: () => void;
  onDismiss: () => void;
}

export function AlertPill({ dayGroups, onView, onDismiss }: AlertPillProps) {
  const today = dateOnly(nowIST());
  const todayGroup = dayGroups.find((g) => g.digestDate === today);
  const screenerCount = new Set((todayGroup?.digests ?? []).map((d) => d.screenerId)).size;

  return (
    <button
      type="button"
      onClick={onView}
      className="fixed bottom-[24px] right-[24px] z-40 flex w-[300px] origin-bottom-right animate-[widget-scale-in_300ms_cubic-bezier(0.32,0.72,0,1)] items-start gap-3 rounded-[20px] border border-border bg-warm p-4 text-left shadow-[0_8px_32px_rgba(38,49,105,0.10)] max-md:inset-x-4 max-md:right-4 max-md:w-auto max-md:bottom-[20px]"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-gold">
        <BellIcon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-[13.5px] font-semibold text-navy">
          {screenerCount} screener{screenerCount === 1 ? "" : "s"} updated · 4:00 PM
        </span>
        <span className="mt-0.5 block text-[12px] text-alert-muted">
          Stocks entered and exited today
        </span>
        <span className="mt-1.5 inline-block text-[13px] font-medium text-gold">View</span>
      </span>
      <span
        role="button"
        tabIndex={0}
        aria-label="Dismiss"
        onClick={(e) => {
          e.stopPropagation();
          onDismiss();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.stopPropagation();
            e.preventDefault();
            onDismiss();
          }
        }}
        className="shrink-0 rounded-full p-1 text-alert-muted transition-colors duration-200 ease-out hover:text-navy"
      >
        <CloseIcon className="h-3.5 w-3.5" />
      </span>
    </button>
  );
}
