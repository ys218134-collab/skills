export function AlertBadge({ count }: { count: number }) {
  return (
    <span className="flex h-5 min-w-5 items-center justify-center overflow-hidden rounded-full bg-gold px-1 text-[11px] font-semibold text-white">
      <span key={count} className="inline-block animate-[badge-tick_250ms_cubic-bezier(0.32,0.72,0,1)]">
        {count}
      </span>
    </span>
  );
}
