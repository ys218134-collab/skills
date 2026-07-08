import { BellIcon } from "../icons";

interface AlertEmptyStateProps {
  hasSubscriptions: boolean;
  onExploreScreeners: () => void;
}

export function AlertEmptyState({ hasSubscriptions, onExploreScreeners }: AlertEmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-warm text-gold">
        <BellIcon className="h-7 w-7" />
      </span>
      <p className="mt-4 font-heading text-[16px] font-semibold text-navy">You're all caught up</p>
      <p className="mt-1 text-[13px] text-alert-muted">Your next digest lands at 4:00 PM</p>
      {!hasSubscriptions && (
        <>
          <p className="mt-4 text-[13px] text-alert-muted">
            Set an alert on any screener to get daily updates here
          </p>
          <button
            type="button"
            onClick={onExploreScreeners}
            className="mt-3 rounded-[10px] bg-gold px-4 py-2.5 text-[13px] font-medium text-white transition-colors duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-[#b48453]"
          >
            Explore screeners
          </button>
        </>
      )}
    </div>
  );
}
