import { useEffect, useMemo, useState } from "react";
import { Hammer } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { CardGridSkeleton, ProjectCardSkeleton } from "@/components/skeletons/ModuleSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import type { Project, ProjectDifficulty } from "@/types/content";

const DIFFICULTIES: (ProjectDifficulty | "all")[] = [
  "all",
  "beginner",
  "intermediate",
  "advanced",
];

export default function ProjectsListPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState(false);
  const [difficulty, setDifficulty] = useState<ProjectDifficulty | "all">("all");
  const [skillFilter, setSkillFilter] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("projects")
      .select("*")
      .order("title")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setError(true);
          return;
        }
        setProjects((data as Project[]) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const allSkills = useMemo(() => {
    if (!projects) return [];
    return Array.from(new Set(projects.flatMap((p) => p.skills))).slice(0, 12);
  }, [projects]);

  const filtered = useMemo(() => {
    if (!projects) return [];
    return projects.filter((p) => {
      if (difficulty !== "all" && p.difficulty !== difficulty) return false;
      if (skillFilter && !p.skills.includes(skillFilter)) return false;
      return true;
    });
  }, [projects, difficulty, skillFilter]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Projects
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Build something real
          </h1>
          <p className="mt-2 text-muted-foreground">
            Practice projects to strengthen skills for the path you're on.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          {DIFFICULTIES.map((d) => (
            <Button
              key={d}
              size="sm"
              variant={difficulty === d ? "default" : "outline"}
              onClick={() => setDifficulty(d)}
              className="capitalize"
            >
              {d}
            </Button>
          ))}
          {allSkills.length > 0 && (
            <span className="mx-1 h-4 w-px bg-border" aria-hidden />
          )}
          {allSkills.map((skill) => (
            <Button
              key={skill}
              size="sm"
              variant={skillFilter === skill ? "default" : "outline"}
              onClick={() => setSkillFilter(skillFilter === skill ? null : skill)}
            >
              {skill}
            </Button>
          ))}
        </div>

        {projects === null && !error && (
          <CardGridSkeleton Skel={ProjectCardSkeleton} count={6} />
        )}

        {error && (
          <EmptyState
            icon={Hammer}
            title="Couldn't load projects"
            description="Something went wrong reaching the database. Try refreshing the page."
          />
        )}

        {projects !== null && filtered.length === 0 && (
          <EmptyState
            icon={Hammer}
            title="No projects match these filters"
            description="Try clearing a filter to see more options."
            actionLabel="Clear filters"
            onAction={() => {
              setDifficulty("all");
              setSkillFilter(null);
            }}
          />
        )}

        {filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </PageContainer>
    </div>
  );
}
