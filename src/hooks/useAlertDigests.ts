import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mockAlertsBackend } from "../data/mockAlertsBackend";
import type { DigestDayGroup, ScreenerDigest } from "../types/alerts";
import { dateOnly, formatDayLabel, nowIST } from "../lib/tradingCalendar";
import { useAlertWidgetState } from "../context/AlertWidgetContext";

const POLL_INTERVAL_MS = 5 * 60 * 1000;
const POLL_START_HOUR = 15;
const POLL_START_MINUTE = 55;

function isPastPollWindow(reference: Date): boolean {
  return (
    reference.getHours() > POLL_START_HOUR ||
    (reference.getHours() === POLL_START_HOUR && reference.getMinutes() >= POLL_START_MINUTE)
  );
}

export function useAlertDigests() {
  const [digests, setDigests] = useState<ScreenerDigest[]>([]);
  const [loading, setLoading] = useState(true);
  const { requestPillPromotion } = useAlertWidgetState();
  const knownDigestIdsRef = useRef<Set<string>>(new Set());

  const refetch = useCallback(async () => {
    const next = await mockAlertsBackend.getUnseenDigests();
    setDigests(next);
    setLoading(false);
    return next;
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (isPastPollWindow(nowIST())) refetch();
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [refetch]);

  // Auto-promote icon -> pill once today's digest exists and something is
  // unseen. requestPillPromotion is itself idempotent per digest_date, so
  // this is safe to re-run on every fetch (initial load, poll, mid-session arrival).
  useEffect(() => {
    const today = dateOnly(nowIST());
    const todaysUnseen = digests.some((d) => d.digestDate === today && d.unseen);
    if (todaysUnseen) requestPillPromotion(today);
    knownDigestIdsRef.current = new Set(digests.map((d) => d.digestId));
  }, [digests, requestPillPromotion]);

  const dayGroups: DigestDayGroup[] = useMemo(() => {
    const byDate = new Map<string, ScreenerDigest[]>();
    for (const digest of digests) {
      const list = byDate.get(digest.digestDate) ?? [];
      list.push(digest);
      byDate.set(digest.digestDate, list);
    }
    return [...byDate.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([digestDate, group]) => ({
        digestDate,
        label: formatDayLabel(digestDate),
        digests: group,
      }));
  }, [digests]);

  const unseenScreenerIds = useMemo(
    () => new Set(digests.filter((d) => d.unseen).map((d) => d.screenerId)),
    [digests],
  );

  const badgeCount = unseenScreenerIds.size;

  const markScreenerViewed = useCallback(async (screenerId: string) => {
    const now = new Date().toISOString();
    setDigests((prev) =>
      prev.map((d) => (d.screenerId === screenerId ? { ...d, unseen: false, lastViewedAt: now } : d)),
    );
    await mockAlertsBackend.markScreenerViewed(screenerId);
  }, []);

  const markAllViewed = useCallback(async () => {
    const ids = [...unseenScreenerIds];
    const now = new Date().toISOString();
    setDigests((prev) =>
      prev.map((d) => (ids.includes(d.screenerId) ? { ...d, unseen: false, lastViewedAt: now } : d)),
    );
    await mockAlertsBackend.markAllViewed(ids);
  }, [unseenScreenerIds]);

  return {
    loading,
    digests,
    dayGroups,
    badgeCount,
    unseenScreenerIds,
    markScreenerViewed,
    markAllViewed,
    refetch,
  };
}
