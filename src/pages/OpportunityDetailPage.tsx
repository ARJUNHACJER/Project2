import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, MapPin, Clock } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EntityCard } from "@/components/cards/EntityCard";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { supabase } from "@/lib/supabase";

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase.from("opportunities").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      setItem((data as Record<string, unknown> | null) ?? null);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <Shell><p className="text-sm text-muted-foreground">Loading…</p></Shell>;
  if (!item) return <Shell><EmptyState icon={Clock} title="Opportunity not found" description="This opportunity may have been removed." onAction={() => navigate("/opportunities")} actionLabel="Back to opportunities" /></Shell>;

  return (
    <Shell>
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-5 gap-2"><ArrowLeft size={14} />Back</Button>
      <div className="mb-8">
        <p className="font-mono text-xs uppercase tracking-wider text-primary">{String(item.category ?? "Opportunity")}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{String(item.title)}</h1>
        <p className="mt-2 text-muted-foreground">{String(item.organization ?? "")}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <EntityCard><h2 className="mb-3 text-sm font-semibold">About this opportunity</h2><p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{String(item.description ?? "No description provided.")}</p></EntityCard>
        <EntityCard>
          <div className="space-y-3 text-sm text-muted-foreground">
            {item.location ? <p className="flex gap-2"><MapPin size={15} />{String(item.location)}</p> : null}
            {item.deadline ? <p className="flex gap-2 font-mono"><Clock size={15} />{new Date(String(item.deadline)).toLocaleDateString()}</p> : null}
          </div>
          {item.apply_url ? <Button className="mt-6 w-full gap-2" asChild><a href={String(item.apply_url)} target="_blank" rel="noopener noreferrer">Apply <ExternalLink size={14} /></a></Button> : null}
        </EntityCard>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-background"><Navbar /><PageContainer>{children}</PageContainer></div>;
}
