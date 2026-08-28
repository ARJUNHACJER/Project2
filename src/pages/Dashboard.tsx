import { useEffect, useState } from "react";
import { ArrowRight, Briefcase, CalendarDays, Gift, Library, Route, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EntityCard } from "@/components/cards/EntityCard";
import { OpportunityCard } from "@/components/cards/OpportunityCard";
import { EventCard } from "@/components/cards/EventCard";
import { EmptyState } from "@/components/EmptyState";
import { ThreadProgress } from "@/components/ThreadProgress";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";

type Opportunity = Record<string, unknown> & { id: string };
type Event = Record<string, unknown> & { id: string };
type Benefit = Record<string, unknown> & { id: string };

export default function Dashboard() {
  const { session, profile } = useAuth();
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [progress, setProgress] = useState<{ completed_steps: number; total_steps: number; current_step_label: string | null } | null>(null);
  const userId = session?.user?.id;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const now = new Date().toISOString();
      const [opps, evts, bfts, roadmap] = await Promise.all([
        supabase.from("opportunities").select("*").order("deadline", { ascending: true, nullsFirst: false }).limit(6),
        supabase.from("events").select("*").gte("starts_at", now).order("starts_at", { ascending: true }).limit(6),
        supabase.from("benefits").select("*").limit(6),
        userId ? supabase.from("roadmap_progress").select("completed_steps,total_steps,current_step_label").eq("user_id", userId).order("updated_at", { ascending: false }).limit(1).maybeSingle() : Promise.resolve({ data: null }),
      ]);
      if (cancelled) return;
      setOpportunities((opps.data as Opportunity[]) ?? []);
      setEvents((evts.data as Event[]) ?? []);
      setBenefits((bfts.data as Benefit[]) ?? []);
      setProgress((roadmap.data as typeof progress) ?? null);
    }
    load();
    return () => { cancelled = true; };
  }, [userId]);

  const completed = progress?.completed_steps ?? 0;
  const total = progress?.total_steps ?? 1;
  const percent = Math.min(100, Math.round((completed / Math.max(total, 1)) * 100));
  const firstName = profile?.college ? profile.college.split(" ")[0] : session?.user.email?.split("@")[0] ?? "there";

  return (
    <div className="min-h-screen bg-background"><Navbar /><PageContainer>
      <div className="mb-8 flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Dashboard</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Welcome, {firstName}</h1>
        <p className="text-muted-foreground">Pick up where you left off and discover what is next.</p>
      </div>

      <EntityCard className="mb-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div><p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Continue your journey</p><h2 className="mt-1 text-lg font-semibold">{progress?.current_step_label ?? "Build your career path"}</h2></div>
          <span className="font-mono text-sm text-primary">{percent}%</span>
        </div>
        <div className="mt-6"><ThreadProgress stages={[{ key: "campus", label: "Campus", items: [] }, { key: "skills", label: "Skills", items: [] }, { key: "career", label: "Career", items: [] }, { key: "opportunities", label: "Opportunities", items: [] }]} /></div>
        <div className="mt-4 flex justify-end"><Link to="/career" className="inline-flex items-center gap-1 text-sm font-medium text-primary">Explore career paths <ArrowRight size={14} /></Link></div>
      </EntityCard>

      <Section title="Opportunities for you" icon={Briefcase} href="/opportunities">
        {opportunities.length ? opportunities.map((item) => <OpportunityCard key={item.id} opportunity={item as never} />) : <EmptyState icon={Briefcase} title="No opportunities yet" description="Add opportunities from the admin panel or check back later." />}
      </Section>
      <Section title="Upcoming campus events" icon={CalendarDays} href="/campus">
        {events.length ? events.map((item) => <EventCard key={item.id} event={item as never} />) : <EmptyState icon={CalendarDays} title="No upcoming events" description="Campus events will appear here when they are published." />}
      </Section>
      <Section title="Student benefits" icon={Gift} href="/benefits">
        {benefits.length ? benefits.map((item) => <EntityCard key={item.id}><p className="text-xs text-muted-foreground">{String(item.provider ?? "Provider")}</p><h3 className="mt-1 text-sm font-semibold">{String(item.benefit ?? item.title ?? "Student benefit")}</h3></EntityCard>) : <EmptyState icon={Gift} title="No benefits yet" description="Benefits will appear here when they are published." />}
      </Section>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[["/campus","Events",CalendarDays],["/opportunities","Opportunities",Briefcase],["/career","Roadmaps",Route],["/projects","Projects",Sparkles],["/benefits","Benefits",Gift],["/resources","Resources",Library]].map(([href,label,Icon]) => <Link key={String(href)} to={String(href)} className="flex min-h-24 flex-col justify-between rounded-card border border-border bg-surface p-4 transition-colors hover:border-primary"><Icon size={18} className="text-primary" /><span className="text-sm font-medium">{String(label)}</span></Link>)}
      </div>
    </PageContainer></div>
  );
}

function Section({ title, icon: Icon, href, children }: { title: string; icon: typeof Briefcase; href: string; children: React.ReactNode }) {
  return <section className="mb-10"><div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-base font-semibold"><Icon size={16} className="text-primary" />{title}</h2><Link to={href} className="text-xs font-medium text-primary">View all</Link></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div></section>;
}
