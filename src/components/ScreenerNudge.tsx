import type { Ref } from "react";
import type { Variant } from "../data/articleContext";
import { nudgeCopy } from "../data/articleContext";
import { useImpressionTracking, useNudgeClick } from "../hooks/useNudgeInteraction";
import { ArrowRightIcon, FilterIcon } from "./icons";

type NudgeKind = "card" | "editorial" | "line";

interface ScreenerNudgeProps {
  variant: Variant;
  kind: NudgeKind;
}

export function ScreenerNudge({ variant, kind }: ScreenerNudgeProps) {
  const onClick = useNudgeClick(variant, kind);
  const impressionRef = useImpressionTracking<HTMLElement>(variant, kind);

  if (kind === "card") {
    return (
      <div
        ref={impressionRef as Ref<HTMLDivElement>}
        className="rounded-xl border border-[#E8D9C8] bg-warm p-4"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-gold">
          <FilterIcon className="h-4 w-4" />
        </div>
        <h3 className="mt-3 font-heading text-[15px] font-bold text-navy">
          {nudgeCopy.eyebrow}
        </h3>
        <p className="mt-1 text-[13px] leading-snug text-body">{nudgeCopy.body}</p>
        <button
          type="button"
          onClick={onClick}
          className="mt-3 w-full rounded-lg bg-gold px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 ease-out hover:bg-[#b48453]"
        >
          {nudgeCopy.ctaLabel} →
        </button>
      </div>
    );
  }

  if (kind === "editorial") {
    return (
      <aside
        ref={impressionRef as Ref<HTMLElement>}
        className="my-6 border-l-[3px] border-gold bg-warm py-4 pl-5 pr-4"
      >
        <h3 className="font-heading text-[17px] font-bold text-navy">{nudgeCopy.headline}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-body">
          Filter them by sector, market cap, and fundamentals right inside fuzz.
        </p>
        <button
          type="button"
          onClick={onClick}
          className="mt-2 inline-flex items-center gap-1 text-[14px] font-medium text-gold underline decoration-transparent underline-offset-2 transition-colors duration-150 ease-out hover:decoration-gold"
        >
          {nudgeCopy.inlineCtaLabel} →
        </button>
      </aside>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      ref={impressionRef as Ref<HTMLButtonElement>}
      className="group my-6 flex w-full items-center gap-1.5 text-left text-[14px] font-medium text-navy"
    >
      {nudgeCopy.continueLabel}
      <ArrowRightIcon className="h-3.5 w-3.5 text-gold transition-transform duration-150 ease-out group-hover:translate-x-0.5" />
    </button>
  );
}
