import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Library } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EmptyState } from "@/components/EmptyState";
import { ResourceRowSkeleton } from "@/components/skeletons/ModuleSkeletons";
import { supabase } from "@/lib/supabase";
import type { Resource, ResourceCategory } from "@/types/content";

const CATEGORIES: ResourceCategory[] = [
  "Learn",
  "Build",
  "Career",
  "Developer",
  "Student Life",
];

function ResourceRow({ resource }: { resource: Resource }) {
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
        <ExternalLink size={10} />
      </span>
    </a>
  );
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[] | null>(null);
  const [error, setError] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ResourceCategory>(CATEGORIES[0]);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("resources")
      .select("*")
      .order("title")
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setError(true);
          return;
        }
        setResources((data as Resource[]) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => (resources ?? []).filter((r) => r.category === activeCategory),
    [resources, activeCategory],
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Resources
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Curated links
          </h1>
          <p className="mt-2 text-muted-foreground">
            Handpicked, hosted elsewhere — every link opens on the original site.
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

        <div className="rounded-sm border border-border">
          {resources === null && !error && (
            <>
              <ResourceRowSkeleton />
              <ResourceRowSkeleton />
              <ResourceRowSkeleton />
            </>
          )}

          {error && (
            <div className="p-2">
              <EmptyState
                icon={Library}
                title="Couldn't load resources"
                description="Something went wrong reaching the database. Try refreshing the page."
              />
            </div>
          )}

          {resources !== null && filtered.length === 0 && (
            <div className="p-2">
              <EmptyState
                icon={Library}
                title={`No ${activeCategory} resources yet`}
                description="We're still adding to this category. Check another tab or come back soon."
              />
            </div>
          )}

          {filtered.map((resource) => (
            <ResourceRow key={resource.id} resource={resource} />
          ))}
        </div>
      </PageContainer>
    </div>
  );
}
