import type { Variant } from "../data/articleContext";

const VARIANTS: Variant[] = ["A", "B", "C"];

interface VariantSwitcherProps {
  variant: Variant;
  onChange: (v: Variant) => void;
}

export function VariantSwitcher({ variant, onChange }: VariantSwitcherProps) {
  return (
    <div className="fixed bottom-4 left-4 z-40 flex gap-1 rounded-full border border-border bg-white/95 p-1 shadow-[0_1px_3px_rgba(38,49,105,0.06)] backdrop-blur-sm">
      {VARIANTS.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`flex h-7 w-7 items-center justify-center rounded-full text-[12px] font-medium transition-colors duration-150 ease-out ${
            variant === v ? "bg-navy text-white" : "text-muted hover:text-navy"
          }`}
          aria-pressed={variant === v}
          aria-label={`Variant ${v}`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
