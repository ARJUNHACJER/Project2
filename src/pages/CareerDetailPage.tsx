import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ExternalLink, Users, ListChecks, Lightbulb, Briefcase } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EntityCard } from "@/components/cards/EntityCard";
import { SkillChip } from "@/components/SkillChip";
import { Button } from "@/components/ui/button";
import { ThreadProgress } from "@/components/ThreadProgress";
import { EmptyState } from "@/components/EmptyState";
// Assumed to already exist from Part 1/2 (used on the dashboard/opportunities module).
import { OpportunityCard } from "@/components/cards/OpportunityCard";
import { supabase } from "@/lib/supabase";
import type { CareerPath, Opportunity } from "@/types/content";

export default function CareerDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [path, setPath] = useState<CareerPath | null | undefined>(undefined);
  const [related, setRelated] = useState<Opportunity[]>([]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    supabase
      .from("career_paths")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()
      .then(async ({ data }) => {
        if (cancelled) return;
        setPath((data as CareerPath) ?? null);
        if (data) {
          const { data: opps } = await supabase
            .from("opportunities")
            .select("*")
            .eq("career_path_id", data.id)
            .limit(6);
          if (!cancelled) setRelated((opps as Opportunity[]) ?? []);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (path === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageContainer>
          <p className="text-sm text-muted-foreground">Loading…</p>
        </PageContainer>
      </div>
    );
  }

  if (path === null) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageContainer>
          <EmptyState
            icon={Briefcase}
            title="Career path not found"
            description="This path may have been renamed or removed."
            actionLabel="Back to career paths"
            onAction={() => (window.location.href = "/career")}
          />
        </PageContainer>
      </div>
    );
  }

  const stages = [
    { key: "beginner", label: "Beginner", items: path.progression.beginner },
    { key: "intermediate", label: "Intermediate", items: path.progression.intermediate },
    { key: "advanced", label: "Advanced", items: path.progression.advanced },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-8">
          <Link to="/career" className="text-xs text-muted-foreground hover:text-foreground">
            ← Career paths
          </Link>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {path.title}
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{path.summary}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {path.core_skills.map((skill) => (
              <SkillChip key={skill} label={skill} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <EntityCard>
              <div className="mb-3 flex items-center gap-2">
                <Users size={15} className="text-primary" />
                <h2 className="text-sm font-semibold">Who it's for</h2>
              </div>
              <p className="text-sm text-muted-foreground">{path.who_its_for}</p>
            </EntityCard>

            <EntityCard>
              <div className="mb-3 flex items-center gap-2">
                <ListChecks size={15} className="text-primary" />
                <h2 className="text-sm font-semibold">Prerequisites</h2>
              </div>
              <ul className="space-y-1.5">
                {path.prerequisites.map((item) => (
                  <li key={item} className="text-sm text-muted-foreground">
                    • {item}
                  </li>
                ))}
              </ul>
            </EntityCard>

            <EntityCard>
              <div className="mb-3 flex items-center gap-2">
                <Lightbulb size={15} className="text-primary" />
                <h2 className="text-sm font-semibold">Project ideas</h2>
              </div>
              <ul className="space-y-1.5">
                {path.project_ideas.map((item) => (
                  <li key={item} className="text-sm text-muted-foreground">
                    • {item}
                  </li>
                ))}
              </ul>
            </EntityCard>

            <EntityCard>
              <h2 className="mb-4 text-sm font-semibold">Progression</h2>
              <ThreadProgress stages={stages} />
            </EntityCard>

            <Button variant="outline" className="w-fit gap-1.5" asChild>
              <a href={path.roadmap_url} target="_blank" rel="noopener noreferrer">
                Explore roadmap.sh
                <ExternalLink size={14} />
              </a>
            </Button>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold">Related opportunities</h2>
            {related.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="Nothing posted yet"
                description="We'll show internships and roles matched to this path here as they come in."
              />
            ) : (
              <div className="flex flex-col gap-3">
                {related.map((opp) => (
                  <OpportunityCard key={opp.id} opportunity={opp} />
                ))}
              </div>
            )}
          </div>
        </div>
      </PageContainer>
    </div>
  );
}
