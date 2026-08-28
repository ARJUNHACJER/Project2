import { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Meaningful empty state — used whenever a filtered or fetched list comes
 * back empty. Never render a bare "no results" string; this always frames
 * it as either "nothing here yet" (no data) or "try a different filter"
 * (filtered to zero), plus a way out.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border px-6 py-16 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-muted text-muted-foreground">
        <Icon size={18} />
      </span>
      <div className="max-w-sm">
        <h3 className="text-sm font-semibold">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
