import { Link } from "react-router-dom";
import { Bookmark, Clock, MapPin } from "lucide-react";
import { EntityCard } from "@/components/cards/EntityCard";
import { Button } from "@/components/ui/button";

export interface OpportunityCardData {
  id: string;
  title: string;
  organization?: string | null;
  category?: string | null;
  location?: string | null;
  mode?: string | null;
  deadline?: string | null;
  skills?: string[] | null;
}

export function OpportunityCard({
  opportunity,
}: {
  opportunity: OpportunityCardData;
}) {
  return (
    <Link to={`/opportunities/${opportunity.id}`} className="block h-full">
      <EntityCard className="flex h-full flex-col gap-3 hover:border-primary">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-muted-foreground">{opportunity.organization ?? "Opportunity"}</span>
            <h3 className="mt-1 text-sm font-semibold">{opportunity.title}</h3>
          </div>
          <Button type="button" variant="ghost" size="sm" aria-label="Save opportunity" onClick={(event) => event.preventDefault()}>
            <Bookmark size={15} />
          </Button>
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {opportunity.location && <span className="inline-flex items-center gap-1"><MapPin size={12} />{opportunity.location}</span>}
          {opportunity.mode && <span className="capitalize">{opportunity.mode}</span>}
          {opportunity.deadline && <span className="inline-flex items-center gap-1 font-mono"><Clock size={12} />{new Date(opportunity.deadline).toLocaleDateString()}</span>}
        </div>
      </EntityCard>
    </Link>
  );
}
