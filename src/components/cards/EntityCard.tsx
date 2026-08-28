import * as React from "react";
import { cn } from "@/lib/utils";

export interface EntityCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * EntityCard is the base visual primitive for every "card" surface in the
 * app: 12px radius, 1px token border, surface background, no resting
 * shadow, and a border-color transition to primary on hover.
 *
 * Future components (OpportunityCard, EventCard, ProjectCard,
 * BenefitCard, ...) should compose this component rather than
 * re-implementing its styling:
 *
 *   function OpportunityCard({ title, children, ...props }: Props) {
 *     return (
 *       <EntityCard {...props}>
 *         <h3>{title}</h3>
 *         {children}
 *       </EntityCard>
 *     );
 *   }
 */
export const EntityCard = React.forwardRef<HTMLDivElement, EntityCardProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-card border border-border bg-surface p-5 shadow-none transition-colors duration-200 hover:border-primary",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
EntityCard.displayName = "EntityCard";
