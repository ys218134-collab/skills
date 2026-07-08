// Prototype-only navigation: this repo has no router, so page switching and
// the edge-case toggles below stand in for real route changes / server
// events while demoing the alert widget across "every route".
interface DemoNavProps {
  page: "article" | "screeners" | "screener-detail";
  onNavigate: (page: "article" | "screeners") => void;
}

export function DemoNav({ page, onNavigate }: DemoNavProps) {
  return (
    <div className="fixed left-4 top-4 z-40 flex gap-1 rounded-full border border-border bg-white/95 p-1 text-[13px] shadow-[0_1px_3px_rgba(38,49,105,0.06)] backdrop-blur-sm">
      {(["article", "screeners"] as const).map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onNavigate(p)}
          className={`rounded-full px-3 py-1.5 font-medium transition-colors duration-200 ease-out ${
            page === p || (p === "screeners" && page === "screener-detail")
              ? "bg-navy text-white"
              : "text-muted hover:text-navy"
          }`}
        >
          {p === "article" ? "Discover" : "Screeners"}
        </button>
      ))}
    </div>
  );
}

interface DemoControlsProps {
  noSubscriptions: boolean;
  onToggleNoSubscriptions: () => void;
  onSimulateDigestLanding: () => void;
}

export function DemoControls({
  noSubscriptions,
  onToggleNoSubscriptions,
  onSimulateDigestLanding,
}: DemoControlsProps) {
  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col gap-1.5 rounded-2xl border border-border bg-white/95 p-2 text-[12px] shadow-[0_1px_3px_rgba(38,49,105,0.06)] backdrop-blur-sm">
      <span className="px-1.5 text-[11px] font-medium uppercase tracking-wide text-muted">
        Demo controls
      </span>
      <button
        type="button"
        onClick={onSimulateDigestLanding}
        className="rounded-full bg-cool px-3 py-1.5 text-left font-medium text-navy transition-colors duration-200 hover:bg-border"
      >
        Simulate digest landing
      </button>
      <button
        type="button"
        onClick={onToggleNoSubscriptions}
        className="rounded-full bg-cool px-3 py-1.5 text-left font-medium text-navy transition-colors duration-200 hover:bg-border"
      >
        {noSubscriptions ? "Restore subscriptions" : "Simulate zero subscriptions"}
      </button>
    </div>
  );
}
