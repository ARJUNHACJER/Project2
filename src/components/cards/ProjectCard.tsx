import { Link } from "react-router-dom";
import { Hammer } from "lucide-react";
import { EntityCard } from "@/components/cards/EntityCard";
import { SkillChip } from "@/components/SkillChip";
import type { Project, ProjectDifficulty } from "@/types/content";

const DIFFICULTY_STYLES: Record<ProjectDifficulty, string> = {
  beginner: "bg-emerald-500/10 text-emerald-600",
  intermediate: "bg-amber-500/10 text-amber-600",
  advanced: "bg-rose-500/10 text-rose-600",
};

function DifficultyBadge({ level }: { level: ProjectDifficulty }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${DIFFICULTY_STYLES[level]}`}
    >
      {level}
    </span>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link to={`/projects/${project.id}`} className="block">
      <EntityCard className="flex h-full flex-col gap-4 hover:border-primary">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary-tint text-primary">
              <Hammer size={16} />
            </span>
            <h3 className="text-sm font-semibold">{project.title}</h3>
          </div>
          <DifficultyBadge level={project.difficulty} />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {project.skills.slice(0, 3).map((skill) => (
            <SkillChip key={skill} label={skill} />
          ))}
        </div>

        <div className="mt-auto flex flex-wrap gap-1.5 border-t border-border pt-3">
          {project.technologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-sm bg-muted px-2 py-0.5 text-xs text-foreground"
            >
              {tech}
            </span>
          ))}
        </div>
      </EntityCard>
    </Link>
  );
}
