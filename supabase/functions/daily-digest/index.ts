// Supabase Edge Function: daily screener digest job.
// Scheduled via cron at 4:00 PM IST (10:30 UTC) on trading days.
//   supabase functions deploy daily-digest
//   supabase functions schedule daily-digest --cron "30 10 * * 1-5"
// (the 1-5 cron range covers weekdays; NSE holidays are skipped in code below
// since cron cannot express a lunar holiday calendar.)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isTradingDay } from "./holidays.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

function todayIST(): Date {
  const now = new Date();
  const istString = now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
  return new Date(istString);
}

function toDateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function tradingDaysBefore(date: Date, count: number): Date {
  const cursor = new Date(date);
  let remaining = count;
  while (remaining > 0) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
    if (isTradingDay(cursor)) remaining -= 1;
  }
  return cursor;
}

// Hook point: delegates to the existing screener execution engine. Swap this
// for whatever already computes a screener's live constituent list elsewhere
// in the app (e.g. an RPC that runs the screener's filter definition).
async function fetchCurrentConstituents(
  supabase: ReturnType<typeof createClient>,
  screenerId: string,
): Promise<string[]> {
  const { data, error } = await supabase.rpc("run_screener", { screener_id: screenerId });
  if (error) throw error;
  return (data as string[] | null) ?? [];
}

function diffSets(today: string[], previous: string[]) {
  const todaySet = new Set(today);
  const previousSet = new Set(previous);
  return {
    entered: today.filter((s) => !previousSet.has(s)),
    exited: previous.filter((s) => !todaySet.has(s)),
  };
}

Deno.serve(async () => {
  const today = todayIST();

  if (!isTradingDay(today)) {
    return new Response(
      JSON.stringify({ skipped: true, reason: "not a trading day", date: toDateOnly(today) }),
      { headers: { "content-type": "application/json" } },
    );
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);
  const todayDate = toDateOnly(today);
  const previousDate = toDateOnly(tradingDaysBefore(today, 1));

  const { data: subscriptionRows, error: subsError } = await supabase
    .from("alert_subscriptions")
    .select("screener_id");

  if (subsError) {
    return new Response(JSON.stringify({ error: subsError.message }), { status: 500 });
  }

  const screenerIds = [...new Set((subscriptionRows ?? []).map((r) => r.screener_id as string))];
  const results: Array<{ screenerId: string; status: string }> = [];

  for (const screenerId of screenerIds) {
    try {
      const symbols = await fetchCurrentConstituents(supabase, screenerId);

      const { error: snapshotError } = await supabase
        .from("screener_snapshots")
        .upsert(
          { screener_id: screenerId, snapshot_date: todayDate, symbols },
          { onConflict: "screener_id,snapshot_date" },
        );
      if (snapshotError) throw snapshotError;

      const { data: previousSnapshot, error: prevError } = await supabase
        .from("screener_snapshots")
        .select("symbols")
        .eq("screener_id", screenerId)
        .lt("snapshot_date", todayDate)
        .order("snapshot_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (prevError) throw prevError;

      if (!previousSnapshot) {
        // First snapshot ever for this screener — nothing to diff against yet.
        results.push({ screenerId, status: "baseline snapshot only" });
        continue;
      }

      const { entered: rawEntered, exited: rawExited } = diffSets(
        symbols,
        previousSnapshot.symbols as string[],
      );

      // Churn: a symbol that flickered in/out across the last two trading
      // days nets to zero and should never render as both an entered row and
      // an exited row. Compare against yesterday's digest (if any) to catch
      // symbols that left yesterday and rejoined today, or joined yesterday
      // and left today.
      const { data: previousDigest } = await supabase
        .from("screener_digests")
        .select("entered, exited")
        .eq("screener_id", screenerId)
        .eq("digest_date", previousDate)
        .maybeSingle();

      const yesterdayEntered = new Set((previousDigest?.entered as string[]) ?? []);
      const yesterdayExited = new Set((previousDigest?.exited as string[]) ?? []);

      const churned: string[] = [];
      const entered = rawEntered.filter((s) => {
        if (yesterdayExited.has(s)) {
          churned.push(s);
          return false;
        }
        return true;
      });
      const exited = rawExited.filter((s) => {
        if (yesterdayEntered.has(s)) {
          churned.push(s);
          return false;
        }
        return true;
      });

      if (entered.length === 0 && exited.length === 0 && churned.length === 0) {
        // No row written = no alert = no badge. Never surface "0 changes."
        results.push({ screenerId, status: "no changes" });
        continue;
      }

      const { error: digestError } = await supabase
        .from("screener_digests")
        .upsert(
          {
            screener_id: screenerId,
            digest_date: todayDate,
            entered,
            exited,
            churned,
          },
          { onConflict: "screener_id,digest_date" },
        );
      if (digestError) throw digestError;

      results.push({ screenerId, status: "digest written" });
    } catch (err) {
      results.push({ screenerId, status: `error: ${(err as Error).message}` });
    }
  }

  return new Response(JSON.stringify({ date: todayDate, results }), {
    headers: { "content-type": "application/json" },
  });
});
