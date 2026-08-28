import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="pb-20 sm:pb-28">
      <div className="relative overflow-hidden rounded-lg bg-foreground px-6 py-16 text-center text-background sm:px-12">
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-[0.08]" />
        <div className="relative">
          <h2 className="mb-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to connect your journey?
          </h2>
          <p className="mx-auto mb-8 max-w-xl text-background/70">
            Create your profile in a few minutes and pick up right where you
            left off, every time.
          </p>
          <Button size="lg" variant="secondary" asChild>
            <Link to="/signup">Create your profile</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
