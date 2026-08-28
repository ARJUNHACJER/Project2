import { useEffect, useState } from "react";
import { Bell, CalendarDays, Award, Users } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EventCard } from "@/components/cards/EventCard";
import { EntityCard } from "@/components/cards/EntityCard";
import { EmptyState } from "@/components/EmptyState";
import { supabase } from "@/lib/supabase";

const tabs = ["events", "announcements", "clubs", "certificates"] as const;
type Tab = typeof tabs[number];
export default function CampusPage() {
  const [tab, setTab] = useState<Tab>("events");
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { let cancelled = false; setRows(null); setError(false); supabase.from(tab).select("*").order(tab === "events" ? "starts_at" : "created_at", { ascending: false }).limit(24).then(({ data, error }) => { if (cancelled) return; if (error) { setError(true); setRows([]); } else setRows((data as Record<string, unknown>[]) ?? []); }); return () => { cancelled = true; }; }, [tab]);
  return <div className="min-h-screen bg-background"><Navbar /><PageContainer>
    <div className="mb-8"><p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Campus</p><h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">What's happening on campus</h1><p className="mt-2 text-muted-foreground">Events, announcements, clubs and certificates in one place.</p></div>
    <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-3">{tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-sm border px-3 py-2 text-sm capitalize transition-colors ${tab === item ? "border-primary bg-primary-tint text-primary" : "border-border text-muted-foreground hover:border-primary"}`}>{item}</button>)}</div>
    {error ? <EmptyState icon={Bell} title="Couldn't load campus data" description="Check the Supabase table and try again." /> : rows === null ? <p className="text-sm text-muted-foreground">Loading…</p> : rows.length === 0 ? <EmptyState icon={tab === "events" ? CalendarDays : tab === "clubs" ? Users : Award} title={`No ${tab} yet`} description="Published campus content will appear here." /> : tab === "events" ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map((row) => <EventCard key={String(row.id)} event={row as never} />)}</div> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map((row) => <EntityCard key={String(row.id)}><p className="text-xs text-muted-foreground">{String(row.category ?? row.audience ?? row.provider ?? "Campus")}</p><h2 className="mt-1 text-sm font-semibold">{String(row.title ?? row.name ?? "Untitled")}</h2><p className="mt-2 text-sm text-muted-foreground">{String(row.body ?? row.description ?? row.summary ?? "")}</p></EntityCard>)}</div>}
  </PageContainer></div>;
}
