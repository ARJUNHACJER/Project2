import { cn } from "@/lib/utils";

export interface ThreadMotifProps {
  /** Labels for each node, in order. Defaults to the canonical journey. */
  nodes?: string[];
  /**
   * Index of the last COMPLETED node (0-based). Segments up to this node
   * render solid; segments after it render dashed. Defaults to 0 (only
   * the first segment solid), which is the right value for marketing
   * contexts like the landing hero.
   */
  completedUpTo?: number;
  className?: string;
}

const DEFAULT_NODES = ["Campus", "Skills", "Career", "Opportunities"];

/**
 * The thread motif is CampusConnect's signature visual: a horizontal line
 * of dot -> segment -> dot representing the Campus -> Skills -> Career ->
 * Opportunities journey. Completed segments are solid, upcoming segments
 * are dashed, and the final node is rendered in the accent color.
 *
 * Use ONLY in: the landing hero, the Part 2 dashboard progress view, and
 * the Part 3 career path timeline. Do not reuse as generic decoration.
 */
export function ThreadMotif({
  nodes = DEFAULT_NODES,
  completedUpTo = 0,
  className,
}: ThreadMotifProps) {
  const lastIndex = nodes.length - 1;

  return (
    <div
      className={cn(
        "flex w-full max-w-full items-center overflow-hidden",
        className
      )}
      role="img"
      aria-label={`Journey: ${nodes.join(" to ")}`}
    >
      {nodes.map((label, index) => {
        const isFinal = index === lastIndex;
        const isCompletedNode = index <= completedUpTo;
        const segmentIsSolid = index < completedUpTo;

        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  "h-3 w-3 shrink-0 rounded-full border-2",
                  isFinal
                    ? "border-accent bg-accent"
                    : isCompletedNode
                    ? "border-primary bg-primary"
                    : "border-border bg-surface"
                )}
              />
              <span
                className={cn(
                  "whitespace-nowrap text-xs font-medium sm:text-sm",
                  isFinal ? "text-accent" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </div>

            {!isFinal && (
              <div
                className={cn(
                  "mx-2 mb-5 h-0 flex-1 border-t-2 sm:mx-3",
                  segmentIsSolid
                    ? "border-solid border-primary"
                    : "border-dashed border-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
