import { useState } from "react";
import type { ScreenerDigest } from "../../types/alerts";
import { ChevronDownIcon, ExternalLinkIcon } from "../icons";

interface AlertPanelScreenerCardProps {
  digest: ScreenerDigest;
  defaultExpanded: boolean;
  onNavigate: (screenerId: string) => void;
}

type ChangeRow = { symbol: string; kind: "entered" | "exited" | "churned" };

const KIND_LABEL: Record<ChangeRow["kind"], string> = {
  entered: "Entered",
  exited: "Exited",
  churned: "Entered and exited",
};

const MAX_VISIBLE_ROWS = 3;

export function AlertPanelScreenerCard({
  digest,
  defaultExpanded,
  onNavigate,
}: AlertPanelScreenerCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const changeRows: ChangeRow[] = [
    ...digest.entered.map((symbol) => ({ symbol, kind: "entered" as const })),
    ...digest.exited.map((symbol) => ({ symbol, kind: "exited" as const })),
    ...digest.churned.map((symbol) => ({ symbol, kind: "churned" as const })),
  ];
  const visibleRows = changeRows.slice(0, MAX_VISIBLE_ROWS);
  const remaining = changeRows.length - visibleRows.length;

  return (
    <div
      className={`rounded-[14px] border border-border p-3.5 transition-colors duration-[300ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
        digest.unseen ? "bg-warm" : "bg-white"
      }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setExpanded((v) => !v);
          }
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-heading text-[14px] font-semibold text-navy">
            {digest.screenerName}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            {digest.entered.length > 0 && (
              <span className="rounded-[8px] bg-success-bg px-2 py-0.5 text-[11px] font-medium text-success-text">
                +{digest.entered.length} entered
              </span>
            )}
            {digest.exited.length > 0 && (
              <span className="rounded-[8px] bg-danger-bg px-2 py-0.5 text-[11px] font-medium text-danger-text">
                {digest.exited.length} exited
              </span>
            )}
            {digest.churned.map((symbol) => (
              <span
                key={symbol}
                className="rounded-[8px] bg-chip-bg px-2 py-0.5 text-[11px] font-medium text-chip-text"
              >
                {symbol} entered and exited
              </span>
            ))}
          </span>
        </span>
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 text-alert-muted transition-transform duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </div>

      <div
        className="grid transition-[grid-template-rows] duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
        style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
            {visibleRows.map((row) => (
              <div
                key={`${row.kind}-${row.symbol}`}
                className="flex items-center justify-between text-[13px]"
              >
                <span className="font-medium text-navy">{row.symbol}</span>
                <span
                  className={
                    row.kind === "entered"
                      ? "text-success-text"
                      : row.kind === "exited"
                        ? "text-danger-text"
                        : "text-chip-text"
                  }
                >
                  {KIND_LABEL[row.kind]}
                </span>
              </div>
            ))}
            {remaining > 0 && (
              <span className="text-[12px] text-alert-muted">+{remaining} more changes</span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(digest.screenerId);
              }}
              className="mt-1 inline-flex w-fit items-center gap-1 text-[13px] font-medium text-gold"
            >
              View screener <ExternalLinkIcon className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
