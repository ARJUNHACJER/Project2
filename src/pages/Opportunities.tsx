import { useEffect, useState } from "react";
import { Briefcase } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EmptyState } from "@/components/EmptyState";
import { OpportunityCard } from "@/components/cards/OpportunityCard";
import { supabase } from "@/lib/supabase";

export default function Opportunities() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  useEffect(() => {
    supabase.from("opportunities").select("*").order("deadline", { ascending: true }).then(({ data }) => setItems((data as Record<string, unknown>[]) ?? []));
  }, []);
  return <div className="min-h-screen bg-background"><Navbar /><PageContainer>
    <div className="mb-8"><p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Opportunities</p><h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Find your next opportunity</h1></div>
    {items === null ? <p className="text-sm text-muted-foreground">Loading...</p> : items.length === 0 ? <EmptyState icon={Briefcase} title="No opportunities yet" description="Check back soon for internships, hackathons, and more." /> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map((item) => <OpportunityCard key={String(item.id)} opportunity={item as never} />)}</div>}
  </PageContainer></div>;
}
