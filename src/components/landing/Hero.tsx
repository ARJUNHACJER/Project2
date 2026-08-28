import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ThreadMotif } from "@/components/ThreadMotif";
import { Button } from "@/components/ui/button";

const BRANCHES = [
  "Computer Science",
  "Electronics",
  "Mechanical",
  "Design",
  "Commerce",
  "Business",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />

      <div className="relative flex flex-col items-center gap-8 py-16 text-center sm:py-24">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Campus → Skills → Career → Opportunities
        </span>

        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
          Your campus journey,
          <br className="hidden sm:block" /> connected end to end.
        </h1>

        <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
          CampusConnect links where you study to what you build, to where
          you're headed — one thread from campus to career.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" className="group" asChild>
            <Link to="/signup">
              Get started
              <ArrowRight
                size={16}
                className="ml-1 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/login">I already have an account</Link>
          </Button>
        </div>

        <div className="w-full max-w-2xl pt-6">
          <ThreadMotif completedUpTo={1} />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {BRANCHES.map((branch) => (
            <span
              key={branch}
              className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground"
            >
              {branch}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
