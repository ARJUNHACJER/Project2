import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ExternalLink, GraduationCap, Compass, Hammer } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EntityCard } from "@/components/cards/EntityCard";
import { SkillChip } from "@/components/SkillChip";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { supabase } from "@/lib/supabase";
import type { CareerPath, Project } from "@/types/content";

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [careerPath, setCareerPath] = useState<CareerPath | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(async ({ data }) => {
        if (cancelled) return;
        setProject((data as Project) ?? null);
        if (data?.career_path_id) {
          const { data: cp } = await supabase
            .from("career_paths")
            .select("*")
            .eq("id", data.career_path_id)
            .maybeSingle();
          if (!cancelled) setCareerPath((cp as CareerPath) ?? null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (project === undefined) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageContainer>
          <p className="text-sm text-muted-foreground">Loading…</p>
        </PageContainer>
      </div>
    );
  }

  if (project === null) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageContainer>
          <EmptyState
            icon={Hammer}
            title="Project not found"
            description="This project may have been renamed or removed."
            actionLabel="Back to projects"
            onAction={() => (window.location.href = "/projects")}
          />
        </PageContainer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <Link to="/projects" className="text-xs text-muted-foreground hover:text-foreground">
          ← Projects
        </Link>
        <div className="mb-6 mt-2 flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">{project.description}</p>
          </div>
          <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-foreground">
            {project.difficulty}
          </span>
        </div>

        <div className="mb-6 flex flex-wrap gap-1.5">
          {project.skills.map((s) => (
            <SkillChip key={s} label={s} />
          ))}
          {project.technologies.map((t) => (
            <span key={t} className="rounded-sm bg-muted px-2 py-0.5 text-xs text-foreground">
              {t}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-6 lg:col-span-2">
            <EntityCard>
              <h2 className="mb-3 text-sm font-semibold">What you'll learn</h2>
              <ul className="space-y-1.5">
                {project.what_youll_learn.map((item) => (
                  <li key={item} className="text-sm text-muted-foreground">
                    • {item}
                  </li>
                ))}
              </ul>
            </EntityCard>

            {project.resources.length > 0 && (
              <EntityCard>
                <h2 className="mb-3 text-sm font-semibold">Resources</h2>
                <ul className="space-y-2">
                  {project.resources.map((r) => (
                    <li key={r.url}>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                      >
                        {r.label}
                        <ExternalLink size={12} />
                      </a>
                    </li>
                  ))}
                </ul>
              </EntityCard>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {careerPath && (
              <EntityCard>
                <div className="mb-2 flex items-center gap-2">
                  <Compass size={15} className="text-primary" />
                  <h2 className="text-sm font-semibold">Related career path</h2>
                </div>
                <Link
                  to={`/career/${careerPath.slug}`}
                  className="text-sm text-primary hover:underline"
                >
                  {careerPath.title}
                </Link>
              </EntityCard>
            )}

            {project.roadmap_url && (
              <Button variant="outline" className="gap-1.5" asChild>
                <a href={project.roadmap_url} target="_blank" rel="noopener noreferrer">
                  <GraduationCap size={14} />
                  Suggested roadmap
                  <ExternalLink size={12} />
                </a>
              </Button>
            )}
          </div>
        </div>
      </PageContainer>
    </div>
  );
}
