import { useEffect, useState } from "react";
import type { Variant } from "../data/articleContext";
import { nudgeCopy } from "../data/articleContext";
import { useNudgeClick } from "../hooks/useNudgeInteraction";
import { PulseDot } from "./icons";

interface StickyActionBarProps {
  variant: Variant;
}

export function StickyActionBar({ variant }: StickyActionBarProps) {
  const [visible, setVisible] = useState(false);
  const onClick = useNudgeClick(variant, "sticky_bar");

  useEffect(() => {
    let ticking = false;

    const update = () => {
      ticking = false;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      setVisible(fraction > 0.4 && fraction < 0.97);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      className={`pointer-events-none fixed inset-x-3 bottom-4 z-30 flex justify-center transition-all duration-200 ease-out lg:sticky lg:inset-x-auto lg:mx-auto lg:w-full lg:max-w-[720px] ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      }`}
      aria-hidden={!visible}
    >
      <div className="pointer-events-auto flex w-full items-center justify-between gap-4 rounded-2xl border border-border bg-white px-4 py-3 shadow-[0_1px_3px_rgba(38,49,105,0.06)]">
        <div className="flex items-center gap-2">
          <PulseDot />
          <span className="font-heading text-[14px] font-medium text-navy">
            {nudgeCopy.stickyHook}
          </span>
        </div>
        <button
          type="button"
          onClick={onClick}
          className="shrink-0 rounded-lg bg-gold px-4 py-2 text-[13.5px] font-medium text-white transition-colors duration-150 ease-out hover:bg-[#b48453]"
        >
          {nudgeCopy.stickyCta} →
        </button>
      </div>
    </div>
  );
}
