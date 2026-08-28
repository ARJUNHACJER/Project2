import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, ExternalLink, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EntityCard } from "@/components/cards/EntityCard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { supabase } from "@/lib/supabase";
import type { ReactNode } from "react";

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!id) return;
    supabase.from("events").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      setEvent((data as Record<string, unknown> | null) ?? null);
      setLoading(false);
    });
  }, [id]);
  if (loading) return <Shell><p className="text-sm text-muted-foreground">Loading…</p></Shell>;
  if (!event) return <Shell><EmptyState icon={CalendarDays} title="Event not found" description="This event may have been removed." onAction={() => navigate("/campus")} actionLabel="Back to campus" /></Shell>;
  return <Shell>
    <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-5 gap-2"><ArrowLeft size={14} />Back</Button>
    <div className="mb-8"><p className="font-mono text-xs uppercase tracking-wider text-primary">{String(event.category ?? "Campus event")}</p><h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{String(event.title)}</h1><p className="mt-2 text-muted-foreground">{String(event.organizer ?? "")}</p></div>
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <EntityCard><h2 className="mb-3 text-sm font-semibold">About this event</h2><p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{String(event.description ?? "No description provided.")}</p></EntityCard>
      <EntityCard><div className="space-y-3 text-sm text-muted-foreground">{event.starts_at ? <p className="flex gap-2"><CalendarDays size={15} />{new Date(String(event.starts_at)).toLocaleString()}</p> : null}{event.venue ? <p className="flex gap-2"><MapPin size={15} />{String(event.venue)}</p> : null}<p>Registration: {String(event.registration_status ?? "open")}</p></div>{event.registration_url ? <Button className="mt-6 w-full gap-2" asChild><a href={String(event.registration_url)} target="_blank" rel="noopener noreferrer">Register <ExternalLink size={14} /></a></Button> : null}</EntityCard>
    </div>
  </Shell>;
}
function Shell({ children }: { children: ReactNode }) { return <div className="min-h-screen bg-background"><Navbar /><PageContainer>{children}</PageContainer></div>; }
