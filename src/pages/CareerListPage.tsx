import { useEffect, useState } from "react";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { CareerCard } from "@/components/cards/CareerCard";
import { CardGridSkeleton, CareerCardSkeleton } from "@/components/skeletons/ModuleSkeletons";
import { EmptyState } from "@/components/EmptyState";
import { supabase } from "@/lib/supabase";
import type { CareerPath } from "@/types/content";

export default function CareerListPage() {
  const [paths, setPaths] = useState<CareerPath[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("career_paths")
      .select("*")
      .order("title")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setError(true);
          return;
        }
        setPaths((data as CareerPath[]) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Career paths
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Find your track
          </h1>
          <p className="mt-2 text-muted-foreground">
            Explore roles, what they expect from you, and how to get there.
          </p>
        </div>

        {paths === null && !error && (
          <CardGridSkeleton Skel={CareerCardSkeleton} count={6} />
        )}

        {error && (
          <EmptyState
            icon={Compass}
            title="Couldn't load career paths"
            description="Something went wrong reaching the database. Try refreshing the page."
          />
        )}

        {paths !== null && paths.length === 0 && (
          <EmptyState
            icon={Compass}
            title="No career paths yet"
            description="We're still building out this section. Check back soon."
          />
        )}

        {paths !== null && paths.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paths.map((path) => (
              <CareerCard key={path.id} path={path} />
            ))}
          </div>
        )}
      </PageContainer>
    </div>
  );
}
