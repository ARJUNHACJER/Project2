import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import { EntityCard } from "@/components/cards/EntityCard";
import { SkillChip } from "@/components/SkillChip";
import type { CareerPath } from "@/types/content";

export function CareerCard({ path }: { path: CareerPath }) {
  return (
    <Link to={`/career/${path.slug}`} className="block">
      <EntityCard className="flex h-full flex-col gap-4 hover:border-primary">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary-tint text-primary">
            <Compass size={16} />
          </span>
          <h3 className="text-sm font-semibold">{path.title}</h3>
        </div>
        <p className="text-sm text-muted-foreground">{path.summary}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {path.core_skills.slice(0, 4).map((skill) => (
            <SkillChip key={skill} label={skill} />
          ))}
        </div>
      </EntityCard>
    </Link>
  );
}
