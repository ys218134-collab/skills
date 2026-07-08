import { BellIcon } from "../icons";
import { AlertBadge } from "./AlertBadge";

interface AlertIconProps {
  badgeCount: number;
  onClick: () => void;
}

export function AlertIcon({ badgeCount, onClick }: AlertIconProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={badgeCount > 0 ? `Alerts, ${badgeCount} screeners updated` : "Alerts"}
      className="fixed bottom-[24px] right-[24px] z-40 flex h-[52px] w-[52px] items-center justify-center rounded-full border border-border bg-white shadow-[0_8px_32px_rgba(38,49,105,0.10)] transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:shadow-[0_10px_36px_rgba(38,49,105,0.16)] max-md:bottom-[20px] max-md:right-[16px]"
    >
      <BellIcon className="h-[22px] w-[22px] text-gold" />
      {badgeCount > 0 && (
        <span className="absolute -right-1 -top-1">
          <AlertBadge count={badgeCount} />
        </span>
      )}
    </button>
  );
}
