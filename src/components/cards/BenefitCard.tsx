import { ExternalLink, Gift } from "lucide-react";
import { EntityCard } from "@/components/cards/EntityCard";
import { Button } from "@/components/ui/button";
import type { Benefit } from "@/types/content";

const CATEGORY_TINT: Record<string, string> = {
  "Developer Tools": "bg-sky-500/10 text-sky-600",
  Cloud: "bg-indigo-500/10 text-indigo-600",
  AI: "bg-violet-500/10 text-violet-600",
  Design: "bg-pink-500/10 text-pink-600",
  Productivity: "bg-teal-500/10 text-teal-600",
  Learning: "bg-amber-500/10 text-amber-600",
  Career: "bg-rose-500/10 text-rose-600",
};

function formatVerifiedDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function BenefitCard({
  benefit,
  onCheckEligibility,
}: {
  benefit: Benefit;
  onCheckEligibility: (benefit: Benefit) => void;
}) {
  return (
    <EntityCard className="flex h-full flex-col gap-4 hover:border-primary">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-primary-tint text-primary">
            <Gift size={16} />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">{benefit.provider}</p>
            <h3 className="text-sm font-semibold">{benefit.benefit}</h3>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${
            CATEGORY_TINT[benefit.category] ?? "bg-muted text-foreground"
          }`}
        >
          {benefit.category}
        </span>
      </div>

      <p className="text-sm text-muted-foreground">{benefit.eligibility}</p>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
        <span className="font-mono text-[11px] text-muted-foreground">
          Last verified: {formatVerifiedDate(benefit.last_verified_at)}
        </span>
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onCheckEligibility(benefit)}
        >
          Check eligibility
        </Button>
        <Button size="sm" className="flex-1 gap-1.5" asChild>
          <a href={benefit.provider_url} target="_blank" rel="noopener noreferrer">
            Claim benefit
            <ExternalLink size={13} />
          </a>
        </Button>
      </div>
    </EntityCard>
  );
}
