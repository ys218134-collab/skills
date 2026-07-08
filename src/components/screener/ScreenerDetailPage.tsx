import { useEffect, useMemo, useState } from "react";
import type { ScreenerDigest } from "../../types/alerts";
import { getConstituents } from "../../data/mockScreenerConstituents";
import { ChevronDownIcon, ArrowRightIcon } from "../icons";

interface ScreenerDetailPageProps {
  screenerId: string;
  screenerName: string;
  digests: ScreenerDigest[];
  markScreenerViewed: (screenerId: string) => Promise<void>;
  onBack: () => void;
}

export function ScreenerDetailPage({
  screenerId,
  screenerName,
  digests,
  markScreenerViewed,
  onBack,
}: ScreenerDetailPageProps) {
  const latestDigest = useMemo(() => {
    const forScreener = digests
      .filter((d) => d.screenerId === screenerId)
      .sort((a, b) => b.digestDate.localeCompare(a.digestDate));
    return forScreener[0] ?? null;
  }, [digests, screenerId]);

  // Snapshot "was this unseen on arrival" before the mount effect below marks
  // it viewed — otherwise the strip would vanish the instant it should appear.
  const [showChangesStrip, setShowChangesStrip] = useState(() => Boolean(latestDigest?.unseen));
  const [dismissed, setDismissed] = useState(false);
  const [exitedExpanded, setExitedExpanded] = useState(false);

  useEffect(() => {
    markScreenerViewed(screenerId);
  }, [screenerId, markScreenerViewed]);

  const entered = latestDigest?.entered ?? [];
  const exited = latestDigest?.exited ?? [];
  const churned = latestDigest?.churned ?? [];

  const rows = useMemo(() => getConstituents(screenerId, entered), [screenerId, entered]);

  return (
    <div className="mx-auto max-w-[880px] px-4 py-8 lg:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-[13px] font-medium text-alert-muted transition-colors duration-200 hover:text-navy"
      >
        ← Back to screeners
      </button>

      <h1 className="font-heading text-[24px] font-bold text-navy">{screenerName}</h1>

      {showChangesStrip && (entered.length > 0 || exited.length > 0) && (
        <div
          className={`mt-4 flex items-center justify-between rounded-[14px] bg-warm px-4 py-3 transition-opacity duration-[600ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
            dismissed ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <p className="text-[13.5px] font-medium text-navy">
            Since your last visit: {entered.length > 0 && `${entered.length} entered`}
            {entered.length > 0 && exited.length > 0 && " · "}
            {exited.length > 0 && `${exited.length} exited`}
          </p>
          <button
            type="button"
            onClick={() => {
              setDismissed(true);
              window.setTimeout(() => setShowChangesStrip(false), 600);
            }}
            className="text-[13px] font-medium text-gold"
          >
            Dismiss
          </button>
        </div>
      )}

      {exited.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setExitedExpanded((v) => !v)}
            className="flex items-center gap-1 text-[13px] font-medium text-navy"
          >
            Recently exited ({exited.length})
            <ChevronDownIcon
              className={`h-3.5 w-3.5 transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
                exitedExpanded ? "rotate-180" : ""
              }`}
            />
          </button>
          <div
            className="grid transition-[grid-template-rows] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
            style={{ gridTemplateRows: exitedExpanded ? "1fr" : "0fr" }}
          >
            <div className="overflow-hidden">
              <div className="mt-2 flex flex-wrap gap-1.5">
                {exited.map((symbol) => (
                  <span
                    key={symbol}
                    className="rounded-[8px] bg-chip-bg px-2 py-1 text-[12px] font-medium text-chip-text"
                  >
                    {symbol} · exited {latestDigest?.digestDate}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {churned.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {churned.map((symbol) => (
            <span
              key={symbol}
              className="rounded-[8px] bg-chip-bg px-2 py-1 text-[12px] font-medium text-chip-text"
            >
              {symbol} entered and exited
            </span>
          ))}
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-[14px] border border-border">
        <table className="w-full border-collapse text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border bg-cool text-[12px] text-alert-muted">
              <th className="px-4 py-2.5 font-medium">Symbol</th>
              <th className="px-4 py-2.5 font-medium">Price</th>
              <th className="px-4 py-2.5 font-medium">Change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.symbol}
                className={`border-b border-border last:border-b-0 transition-[border-color,box-shadow] duration-[600ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
                  row.isNew && !dismissed
                    ? "shadow-[inset_3px_0_0_0_#C4905A]"
                    : "shadow-[inset_0_0_0_0_transparent]"
                }`}
              >
                <td className="px-4 py-2.5">
                  <span className="flex items-center gap-2 font-medium text-navy">
                    {row.symbol}
                    {row.isNew && !dismissed && (
                      <span className="rounded-[8px] bg-success-bg px-1.5 py-0.5 text-[10px] font-semibold text-success-text">
                        New
                      </span>
                    )}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-body">₹{row.price.toFixed(2)}</td>
                <td
                  className={`px-4 py-2.5 font-medium ${row.changePct >= 0 ? "text-success-text" : "text-danger-text"}`}
                >
                  {row.changePct >= 0 ? "+" : ""}
                  {row.changePct.toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-navy"
      >
        Back to all screeners <ArrowRightIcon className="h-3.5 w-3.5 text-gold" />
      </button>
    </div>
  );
}
