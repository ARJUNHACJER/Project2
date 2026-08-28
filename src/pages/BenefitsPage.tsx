import { useEffect, useMemo, useState } from "react";
import { Gift } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { BenefitCard } from "@/components/cards/BenefitCard";
import { CardGridSkeleton, BenefitCardSkeleton } from "@/components/skeletons/ModuleSkeletons";
import { EmptyState } from "@/components/EmptyState";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";
import type { Benefit, BenefitCategory } from "@/types/content";

const CATEGORIES: BenefitCategory[] = [
  "Developer Tools",
  "Cloud",
  "AI",
  "Design",
  "Productivity",
  "Learning",
  "Career",
];

export default function BenefitsPage() {
  const [benefits, setBenefits] = useState<Benefit[] | null>(null);
  const [error, setError] = useState(false);
  const [activeCategory, setActiveCategory] = useState<BenefitCategory>(CATEGORIES[0]);
  const [eligibilityTarget, setEligibilityTarget] = useState<Benefit | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("benefits")
      .select("*")
      .order("provider")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setError(true);
          return;
        }
        setBenefits((data as Benefit[]) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => (benefits ?? []).filter((b) => b.category === activeCategory),
    [benefits, activeCategory],
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Student benefits
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Perks worth checking
          </h1>
          <p className="mt-2 text-muted-foreground">
            Tools and credits available to students, category by category.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {benefits === null && !error && (
          <CardGridSkeleton Skel={BenefitCardSkeleton} count={6} />
        )}

        {error && (
          <EmptyState
            icon={Gift}
            title="Couldn't load benefits"
            description="Something went wrong reaching the database. Try refreshing the page."
          />
        )}

        {benefits !== null && filtered.length === 0 && (
          <EmptyState
            icon={Gift}
            title={`No ${activeCategory} benefits yet`}
            description="We're still adding to this category. Check another tab or come back soon."
          />
        )}

        {filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((benefit) => (
              <BenefitCard
                key={benefit.id}
                benefit={benefit}
                onCheckEligibility={setEligibilityTarget}
              />
            ))}
          </div>
        )}

        <p className="mt-8 border-t border-border pt-4 text-center text-xs text-muted-foreground">
          Benefits may change, expire, or have eligibility restrictions.
        </p>
      </PageContainer>

      <Dialog open={!!eligibilityTarget} onOpenChange={(open) => !open && setEligibilityTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{eligibilityTarget?.benefit}</DialogTitle>
            <DialogDescription>
              Eligibility for {eligibilityTarget?.provider}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {eligibilityTarget?.eligibility}
          </p>
          <p className="text-xs text-muted-foreground">
            Confirm current terms on the provider's site before applying — offers
            can change without notice.
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
