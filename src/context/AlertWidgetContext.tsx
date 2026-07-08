import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export type WidgetState = "icon" | "pill" | "panel";

const PILL_SHOWN_KEY = "fuzz_pill_shown_for_v1";
const PILL_AUTO_COLLAPSE_MS = 10_000;

interface AlertWidgetContextValue {
  state: WidgetState;
  expand: () => void;
  collapseToIcon: () => void;
  /** Asks to promote icon -> pill for a given digest date. No-ops if already
   * shown today, or queues silently if the user is mid-keystroke. */
  requestPillPromotion: (digestDate: string) => void;
  dismissPill: () => void;
  /** Call on simulated route change so a queued pill (deferred while typing)
   * gets its chance to show, per the "show on next blur or route change" rule. */
  flushQueuedPill: () => void;
}

const AlertWidgetContext = createContext<AlertWidgetContextValue | null>(null);

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
}

export function AlertWidgetProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WidgetState>("icon");
  const collapseTimerRef = useRef<number | null>(null);
  const queuedPillDigestRef = useRef<string | null>(null);
  const isTypingRef = useRef(false);

  const clearCollapseTimer = useCallback(() => {
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
  }, []);

  const showPillNow = useCallback(
    (digestDate: string) => {
      localStorage.setItem(PILL_SHOWN_KEY, digestDate);
      setState((prev) => (prev === "panel" ? prev : "pill"));
      clearCollapseTimer();
      collapseTimerRef.current = window.setTimeout(() => {
        setState((prev) => (prev === "pill" ? "icon" : prev));
      }, PILL_AUTO_COLLAPSE_MS);
    },
    [clearCollapseTimer],
  );

  const requestPillPromotion = useCallback(
    (digestDate: string) => {
      const shownFor = localStorage.getItem(PILL_SHOWN_KEY);
      if (shownFor === digestDate) return;
      if (isTypingRef.current) {
        queuedPillDigestRef.current = digestDate;
        return;
      }
      showPillNow(digestDate);
    },
    [showPillNow],
  );

  const flushQueuedPill = useCallback(() => {
    if (isTypingRef.current) return;
    const queued = queuedPillDigestRef.current;
    if (!queued) return;
    queuedPillDigestRef.current = null;
    requestPillPromotion(queued);
  }, [requestPillPromotion]);

  const expand = useCallback(() => {
    clearCollapseTimer();
    setState("panel");
  }, [clearCollapseTimer]);

  const collapseToIcon = useCallback(() => {
    clearCollapseTimer();
    setState("icon");
  }, [clearCollapseTimer]);

  const dismissPill = useCallback(() => {
    clearCollapseTimer();
    setState("icon");
  }, [clearCollapseTimer]);

  useEffect(() => {
    function handleFocusIn(e: FocusEvent) {
      if (isTypingTarget(e.target)) isTypingRef.current = true;
    }
    function handleFocusOut(e: FocusEvent) {
      if (!isTypingTarget(e.target)) return;
      isTypingRef.current = false;
      const queued = queuedPillDigestRef.current;
      if (queued) {
        queuedPillDigestRef.current = null;
        showPillNow(queued);
      }
    }
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, [showPillNow]);

  useEffect(() => clearCollapseTimer, [clearCollapseTimer]);

  return (
    <AlertWidgetContext.Provider
      value={{ state, expand, collapseToIcon, requestPillPromotion, dismissPill, flushQueuedPill }}
    >
      {children}
    </AlertWidgetContext.Provider>
  );
}

export function useAlertWidgetState() {
  const ctx = useContext(AlertWidgetContext);
  if (!ctx) throw new Error("useAlertWidgetState must be used within AlertWidgetProvider");
  return ctx;
}
