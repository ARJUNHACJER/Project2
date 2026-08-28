// Supabase Edge Function: sync-opportunities
//
// Intended schedule: daily, via `supabase functions schedule` /
// pg_cron calling this function's URL.
//
// What this does now: the dedupe/upsert/last_verified_at pipeline is real
// and wired end-to-end; only `fetchFromExternalSource()` is a stub.
// Part 3+ replaces that one function with a real HTTP call (or several,
// per source) — everything downstream of it does not need to change.
//
// Scope guard: only ever touches rows where source != 'admin'. Admin-
// entered opportunities are never created, updated, or deleted by this
// function.

import { createClient } from "jsr:@supabase/supabase-js@2";

interface ExternalOpportunity {
  externalId: string; // stable id from the source, used for dedupe
  source: string; // e.g. "handshake", "indeed" — never "admin"
  title: string;
  organization: string;
  category: string;
  location: string | null;
  mode: "remote" | "in-person" | "hybrid" | null;
  skills: string[];
  deadline: string | null; // ISO date
  applyUrl: string;
  description: string | null;
}

/**
 * [STUB] Replace with a real fetch against the external source(s).
 * Must keep returning ExternalOpportunity[] with a stable `externalId`
 * per source — that's what dedupe below keys on.
 */
async function fetchFromExternalSource(): Promise<ExternalOpportunity[]> {
  console.log("[sync-opportunities] fetchFromExternalSource is stubbed — returning []");
  return [];
}

/** Dedupe within a single fetch batch by (source, externalId). */
function dedupe(items: ExternalOpportunity[]): ExternalOpportunity[] {
  const seen = new Map<string, ExternalOpportunity>();
  for (const item of items) {
    const key = `${item.source}:${item.externalId}`;
    seen.set(key, item); // last write in the batch wins
  }
  return [...seen.values()];
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST" && req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const startedAt = new Date().toISOString();
  let fetched: ExternalOpportunity[] = [];

  try {
    fetched = await fetchFromExternalSource();
  } catch (err) {
    console.error("[sync-opportunities] fetch failed", err);
    return new Response(JSON.stringify({ ok: false, error: "fetch_failed" }), {
      status: 502,
      headers: { "content-type": "application/json" },
    });
  }

  const deduped = dedupe(fetched).filter((item) => item.source !== "admin");

  const now = new Date().toISOString();
  const rows = deduped.map((item) => ({
    external_id: item.externalId,
    source: item.source,
    title: item.title,
    organization: item.organization,
    category: item.category,
    location: item.location,
    mode: item.mode,
    skills: item.skills,
    deadline: item.deadline,
    apply_url: item.applyUrl,
    description: item.description,
    last_verified_at: now,
    updated_at: now,
  }));

  let upserted = 0;
  let error: string | null = null;

  if (rows.length > 0) {
    // Requires a unique constraint on (source, external_id) — see
    // supabase/migrations/0002_part2.sql. On conflict, refresh the row
    // and bump last_verified_at so stale listings are identifiable later
    // (Part 3+ can prune anything not verified in N days).
    const { error: upsertError, count } = await supabase
      .from("opportunities")
      .upsert(rows, { onConflict: "source,external_id", count: "exact" });

    if (upsertError) {
      error = upsertError.message;
      console.error("[sync-opportunities] upsert failed", upsertError);
    } else {
      upserted = count ?? rows.length;
    }
  }

  const summary = {
    ok: !error,
    startedAt,
    finishedAt: new Date().toISOString(),
    fetched: fetched.length,
    deduped: deduped.length,
    upserted,
    error,
  };

  console.log("[sync-opportunities]", JSON.stringify(summary));

  return new Response(JSON.stringify(summary), {
    status: error ? 500 : 200,
    headers: { "content-type": "application/json" },
  });
});
