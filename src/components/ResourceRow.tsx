import { ExternalLink } from "lucide-react";
import type { Resource } from "@/types/content";

export function ResourceRow({ resource }: { resource: Resource }) {
  return (
    <a
      href={resource.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0 hover:bg-muted/50"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{resource.title}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {resource.description} · {resource.source}
        </p>
      </div>
      <span className="flex shrink-0 items-center gap-1 rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
        External
        <ExternalLink size={10} aria-hidden />
      </span>
    </a>
  );
}
