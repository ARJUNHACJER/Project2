import { Check, Circle } from "lucide-react";
import { EntityCard } from "@/components/cards/EntityCard";

type Node = {
  label: string;
  status: "done" | "current" | "upcoming";
};

const PATH: Node[] = [
  { label: "Skill foundations", status: "done" },
  { label: "Guided projects", status: "done" },
  { label: "Specialization", status: "current" },
  { label: "Portfolio", status: "upcoming" },
  { label: "Interview prep", status: "upcoming" },
];

export function RoadmapPreview() {
  return (
    <section id="roadmap" className="py-20 sm:py-28">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Career paths
          </p>
          <h2 className="mb-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            See the road ahead, not just the next step
          </h2>
          <p className="max-w-md text-muted-foreground">
            Every career goal breaks down into a path you can actually
            follow — the skills to build first, the projects that prove
            them, and what comes after. A full career roadmap explorer is
            coming in a future part of CampusConnect.
          </p>
        </div>

        <EntityCard className="hover:border-border">
          <p className="mb-6 text-sm font-medium text-muted-foreground">
            Example path — UI/UX Designer
          </p>
          <ol className="flex flex-col gap-0">
            {PATH.map((node, i) => (
              <li key={node.label} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className={
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 " +
                      (node.status === "done"
                        ? "border-secondary bg-secondary text-secondary-foreground"
                        : node.status === "current"
                        ? "border-primary text-primary"
                        : "border-border text-muted-foreground")
                    }
                  >
                    {node.status === "done" ? (
                      <Check size={14} />
                    ) : (
                      <Circle size={8} fill="currentColor" />
                    )}
                  </span>
                  {i !== PATH.length - 1 && (
                    <span
                      className={
                        "my-1 w-px flex-1 " +
                        (node.status === "done" ? "bg-secondary" : "bg-border")
                      }
                    />
                  )}
                </div>
                <div className="pb-8">
                  <p
                    className={
                      "text-sm font-medium " +
                      (node.status === "upcoming"
                        ? "text-muted-foreground"
                        : "text-foreground")
                    }
                  >
                    {node.label}
                  </p>
                  {node.status === "current" && (
                    <p className="mt-0.5 text-xs text-primary">In progress</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </EntityCard>
      </div>
    </section>
  );
}
