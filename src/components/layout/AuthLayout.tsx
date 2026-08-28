import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { ThreadMotif } from "@/components/ThreadMotif";

const HIGHLIGHTS = [
  "One profile that follows you from campus to career",
  "Skills you're building, tracked in one place",
  "A clear path from where you are to where you're headed",
];

export function AuthLayout({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      {/* Visual panel — hidden on small screens */}
      <div className="relative hidden overflow-hidden bg-foreground text-background lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-dot-grid pointer-events-none absolute inset-0 opacity-[0.06]" />

        <Link
          to="/"
          className="relative z-10 font-display text-lg font-semibold tracking-tight"
        >
          Campus<span className="text-accent">Connect</span>
        </Link>

        <div className="relative z-10 max-w-md">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-background/50">
            {eyebrow}
          </p>
          <h2 className="mb-8 font-display text-3xl font-semibold leading-tight">
            {title}
          </h2>

          <ThreadMotif
            completedUpTo={2}
            className="mb-8 [&_span]:text-background/60"
          />

          <ul className="flex flex-col gap-3">
            {HIGHLIGHTS.map((line) => (
              <li
                key={line}
                className="flex items-start gap-3 text-sm text-background/75"
              >
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                {line}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 font-mono text-xs text-background/40">
          Built for students, one connected step at a time.
        </p>
      </div>

      {/* Form panel */}
      <div className="flex flex-col items-center justify-center px-6 py-12 sm:px-10">
        <Link
          to="/"
          className="mb-8 font-display text-lg font-semibold tracking-tight lg:hidden"
        >
          Campus<span className="text-primary">Connect</span>
        </Link>
        <div className="w-full max-w-[380px]">{children}</div>
      </div>
    </div>
  );
}
