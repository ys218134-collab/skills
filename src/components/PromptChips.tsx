import { useState } from "react";
import { promptChips, track } from "../data/articleContext";
import type { Variant } from "../data/articleContext";
import { SparkleIcon } from "./icons";

interface PromptChipsProps {
  variant: Variant;
  onSelect: (text: string) => void;
}

export function PromptChips({ variant, onSelect }: PromptChipsProps) {
  const [pressed, setPressed] = useState<string | null>(null);

  const handleSelect = (text: string) => {
    setPressed(text);
    track("prompt_chip_tap", variant, { text });
    onSelect(text);
    window.setTimeout(() => setPressed((p) => (p === text ? null : p)), 150);
  };

  const chipBase =
    "group flex items-center gap-2 rounded-[10px] border border-border bg-white text-left text-navy transition-colors duration-150 ease-out hover:border-gold/40 hover:bg-warm";

  if (variant === "A") {
    return (
      <div className="flex flex-col gap-2">
        {promptChips.map((text) => (
          <button
            key={text}
            type="button"
            onClick={() => handleSelect(text)}
            className={`${chipBase} w-full px-3.5 py-2.5 text-[13.5px] ${
              pressed === text ? "border-gold/40 bg-warm" : ""
            }`}
          >
            <SparkleIcon className="h-3.5 w-3.5 shrink-0 text-gold" />
            <span>{text}</span>
          </button>
        ))}
      </div>
    );
  }

  if (variant === "B") {
    return (
      <div className="relative">
        <div className="scrollbar-hide flex snap-x gap-2 overflow-x-auto pb-1">
          {promptChips.map((text) => (
            <button
              key={text}
              type="button"
              onClick={() => handleSelect(text)}
              className={`${chipBase} shrink-0 snap-start whitespace-nowrap px-3 py-1.5 text-[13px] ${
                pressed === text ? "border-gold/40 bg-warm" : ""
              }`}
            >
              <SparkleIcon className="h-3 w-3 shrink-0 text-gold" />
              <span>{text}</span>
            </button>
          ))}
        </div>
        <div className="pointer-events-none absolute right-0 top-0 h-full w-8 bg-gradient-to-l from-cool to-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {promptChips.map((text, i) => (
        <button
          key={text}
          type="button"
          onClick={() => handleSelect(text)}
          style={{ animationDelay: `${i * 40}ms` }}
          className={`${chipBase} w-full animate-[fade-up_200ms_ease-out_both] px-3.5 py-2.5 text-[13.5px] ${
            pressed === text ? "border-gold/40 bg-warm" : ""
          }`}
        >
          <SparkleIcon className="h-3.5 w-3.5 shrink-0 text-gold" />
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
}
