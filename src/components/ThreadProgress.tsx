// NOTE: The brief says this is the THIRD and final reuse of the thread motif
// introduced in Part 1/2 — meaning a component like this should already exist
// in the repo (e.g. `@/components/ThreadProgress` or similar). Delete this
// file and point the import in CareerDetailPage at the real one if so.
//
// This is a best-effort reconstruction of that pattern, inferred from the
// design tokens visible in Part 2 (rounded-sm badges, primary-tint fills,
// mono labels for anything numeric): a vertical connecting line ("thread")
// running through stage nodes, each expandable to a list of items.

interface ThreadStage {
  key: string;
  label: string; // "Beginner" / "Intermediate" / "Advanced"
  items: string[];
}

interface ThreadProgressProps {
  stages: ThreadStage[];
}

export function ThreadProgress({ stages }: ThreadProgressProps) {
  return (
    <ol className="relative">
      {stages.map((stage, i) => (
        <li key={stage.key} className="relative pb-8 pl-10 last:pb-0">
          {i !== stages.length - 1 && (
            <span
              aria-hidden
              className="absolute left-[15px] top-8 h-[calc(100%-1.75rem)] w-px bg-border"
            />
          )}
          <span className="absolute left-0 top-0.5 flex h-8 w-8 items-center justify-center rounded-sm bg-primary-tint font-mono text-xs text-primary">
            {i + 1}
          </span>
          <h4 className="text-sm font-semibold">{stage.label}</h4>
          <ul className="mt-2 space-y-1.5">
            {stage.items.map((item) => (
              <li
                key={item}
                className="text-sm text-muted-foreground before:mr-2 before:text-primary before:content-['—']"
              >
                {item}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
