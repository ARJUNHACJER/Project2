import {
  GraduationCap,
  Sparkles,
  Compass,
  Briefcase,
  type LucideIcon,
} from "lucide-react";
import { EntityCard } from "@/components/cards/EntityCard";

type Step = {
  index: string;
  icon: LucideIcon;
  title: string;
  description: string;
};

const STEPS: Step[] = [
  {
    index: "01",
    icon: GraduationCap,
    title: "Start with campus",
    description:
      "Add your college, branch, and year once — it anchors everything else in your profile.",
  },
  {
    index: "02",
    icon: Sparkles,
    title: "Track your skills",
    description:
      "Curate the skills you're building so they're ready to show, not just remembered.",
  },
  {
    index: "03",
    icon: Compass,
    title: "Set a career goal",
    description:
      "Name where you're headed so the rest of the platform can point in that direction.",
  },
  {
    index: "04",
    icon: Briefcase,
    title: "Find opportunities",
    description:
      "Coming soon: internships, hackathons, and events matched to your profile.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28">
      <div className="mb-12 flex flex-col items-center text-center">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-primary">
          How it works
        </p>
        <h2 className="max-w-lg font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Four steps, one connected thread
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => (
          <EntityCard key={step.index} className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-primary-tint text-primary">
                <step.icon size={18} />
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {step.index}
              </span>
            </div>
            <div>
              <h3 className="mb-1.5 text-base font-semibold">{step.title}</h3>
              <p className="text-sm text-muted-foreground">
                {step.description}
              </p>
            </div>
          </EntityCard>
        ))}
      </div>
    </section>
  );
}
