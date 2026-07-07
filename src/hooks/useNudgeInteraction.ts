import { useCallback, useEffect, useRef } from "react";
import { nudgeCopy, track } from "../data/articleContext";
import type { Variant } from "../data/articleContext";
import { useToast } from "../components/Toast";

export function useNudgeClick(variant: Variant, placement: string) {
  const { showToast } = useToast();

  return useCallback(() => {
    track("screener_nudge_click", variant, { placement, deepLink: nudgeCopy.deepLink });
    showToast(nudgeCopy.toastMessage);
  }, [variant, placement, showToast]);
}

export function useImpressionTracking<T extends HTMLElement = HTMLDivElement>(
  variant: Variant,
  placement: string,
) {
  const ref = useRef<T | null>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !firedRef.current) {
            firedRef.current = true;
            track("screener_nudge_impression", variant, { placement });
            observer.disconnect();
          }
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [variant, placement]);

  return ref;
}
