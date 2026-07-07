import type { Variant } from "../data/articleContext";
import { ScreenerNudge } from "./ScreenerNudge";

interface ArticleBodyProps {
  variant: Variant;
}

export function ArticleBody({ variant }: ArticleBodyProps) {
  return (
    <div className="text-[15px] leading-relaxed text-body">
      <p>
        Indian equity benchmarks extended their winning run on Friday, with the Sensex climbing
        521.16 points, or 0.67%, to close at 78,285.07, while the Nifty added 159.50 points, or
        0.66%, to settle near 24,430.35. It was the fourth consecutive session of gains for both
        indices, as investors continued to reward strong early Q1 updates from index heavyweights.
      </p>

      <h2 className="mt-6">Market Rally Extends</h2>

      <p className="mt-3">
        The rally added roughly ₹2 lakh crore to investor wealth in a single session, pushing the
        total market capitalisation of BSE-listed firms to about ₹482 lakh crore. Volatility
        stayed subdued through the session, with the India VIX — the market's fear gauge — inching
        up marginally to 11.85, suggesting traders see limited near-term turbulence.
      </p>

      <p className="mt-3">
        Market breadth, however, told a more mixed story. Of the stocks traded on the exchange,
        1,578 advanced while 1,769 declined and 115 remained unchanged, indicating that the
        headline index gains were driven by a narrower set of large-cap movers even as the broader
        market saw selling pressure in several pockets.
      </p>

      <p className="mt-3">
        Beneath the surface, 146 stocks hit fresh 52-week highs during the session, reflecting
        pockets of sustained investor confidence, even as 41 stocks slipped to new 52-week lows.
        Separately, 114 stocks hit their upper circuit limits and 99 hit lower circuits, underlining
        the stock-specific volatility that persisted despite the calmer headline numbers.
      </p>

      {variant === "B" && <ScreenerNudge variant={variant} kind="editorial" />}

      <p className="mt-3">
        Analysts said the broad-based participation in Q1 business updates, particularly from
        banking and auto names, has kept sentiment constructive heading into the earnings season,
        though they cautioned that stretched valuations in pockets of the mid- and small-cap
        universe warrant selective stock picking rather than broad-based buying.
      </p>

      {variant === "B" && <ScreenerNudge variant={variant} kind="line" />}
    </div>
  );
}
