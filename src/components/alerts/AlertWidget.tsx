import { useEffect, useRef } from "react";
import { useAlertWidgetState } from "../../context/AlertWidgetContext";
import type { useAlertDigests } from "../../hooks/useAlertDigests";
import { AlertIcon } from "./AlertIcon";
import { AlertPill } from "./AlertPill";
import { AlertPanel } from "./AlertPanel";

interface AlertWidgetProps {
  hasSubscriptions: boolean;
  digestApi: ReturnType<typeof useAlertDigests>;
  onNavigateToScreener: (screenerId: string) => void;
  onExploreScreeners: () => void;
}

export function AlertWidget({
  hasSubscriptions,
  digestApi,
  onNavigateToScreener,
  onExploreScreeners,
}: AlertWidgetProps) {
  const { state, expand, collapseToIcon, dismissPill } = useAlertWidgetState();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state !== "panel") return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") collapseToIcon();
    }
    function handlePointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        collapseToIcon();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [state, collapseToIcon]);

  function handleNavigate(screenerId: string) {
    // Don't mark-viewed here: the screener detail page's own mount effect
    // owns that upsert, since it must first capture "was this unseen on
    // arrival" to decide whether to render the changes strip. Marking it
    // viewed here would race that capture and the strip would never show.
    // The badge still reads as decremented within the same paint once the
    // page mounts, which is optimistic enough for the handoff.
    collapseToIcon();
    onNavigateToScreener(screenerId);
  }

  return (
    <div ref={containerRef} data-alert-widget>
      {state === "icon" && <AlertIcon badgeCount={digestApi.badgeCount} onClick={expand} />}
      {state === "pill" && (
        <AlertPill dayGroups={digestApi.dayGroups} onView={expand} onDismiss={dismissPill} />
      )}
      {state === "panel" && (
        <AlertPanel
          loading={digestApi.loading}
          dayGroups={digestApi.dayGroups}
          badgeCount={digestApi.badgeCount}
          hasSubscriptions={hasSubscriptions}
          onMinimize={collapseToIcon}
          onMarkAllRead={digestApi.markAllViewed}
          onNavigateToScreener={handleNavigate}
          onExploreScreeners={() => {
            collapseToIcon();
            onExploreScreeners();
          }}
        />
      )}
    </div>
  );
}
