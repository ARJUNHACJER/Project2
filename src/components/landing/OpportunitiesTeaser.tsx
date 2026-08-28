import { Briefcase, Trophy, Award, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";
import { EntityCard } from "@/components/cards/EntityCard";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { icon: Briefcase, label: "Internships" },
  { icon: Trophy, label: "Hackathons" },
  { icon: Award, label: "Scholarships" },
  { icon: CalendarDays, label: "Events" },
];

export function OpportunitiesTeaser() {
  return (
    <section id="opportunities" className="py-20 sm:py-28">
      <div className="mb-12 flex flex-col items-center text-center">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-primary">
          Opportunities
        </p>
        <h2 className="max-w-lg font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Everything you're looking for, in one place
        </h2>
        <p className="mt-3 max-w-md text-muted-foreground">
          Internships, hackathons, scholarships, and events — matched to
          your profile. Landing in a future part of CampusConnect.
        </p>
        <Button variant="outline" className="mt-6" asChild>
          <Link to="/signup">Build your profile</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CATEGORIES.map((category) => (
          <EntityCard
            key={category.label}
            className="flex flex-col items-center gap-3 py-8 text-center"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-muted text-foreground">
              <category.icon size={18} />
            </span>
            <span className="text-sm font-medium">{category.label}</span>
            <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
              Coming soon
            </span>
          </EntityCard>
        ))}
      </div>
    </section>
  );
}
