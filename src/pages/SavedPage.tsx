import { useEffect, useMemo, useState } from "react";
import { Bookmark } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/lib/supabase";
import type { SavedItem, SavedItemType } from "@/types/admin";

// Existing per-type cards from Parts 2-3. Not reimplemented here — imported
// as-is. If any of these live at a different path in your repo, fix the
// import, not the component.
import { OpportunityCard } from "@/components/cards/OpportunityCard";
import { EventCard } from "@/components/cards/EventCard";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { BenefitCard } from "@/components/cards/BenefitCard";
// Resources don't have a dedicated card component (Part 3 renders them as
// rows) — reuse that row, not a new card, to stay consistent with /resources.
import { ResourceRow } from "@/components/ResourceRow";
import { X } from "lucide-react";

// Wraps any existing card with a remove control, without requiring changes
// to OpportunityCard/EventCard/etc. — those components keep whatever props
// they already have.
function SavedItemSlot({
  onUnsave,
  label,
  children,
}: {
  onUnsave: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group relative">
      {children}
      <button
        onClick={onUnsave}
        aria-label={`Remove ${label} from saved`}
        className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-muted-foreground opacity-0 shadow-sm ring-1 ring-border transition-opacity hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100"
      >
        <X size={14} />
      </button>
    </div>
  );
}

const FILTERS: { key: SavedItemType | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "opportunity", label: "Opportunities" },
  { key: "event", label: "Events" },
  { key: "project", label: "Projects" },
  { key: "resource", label: "Resources" },
  { key: "benefit", label: "Benefits" },
];

// One row per saved item, joined with its source table. Supabase doesn't do
// polymorphic joins natively, so this fetches saved_items then hydrates each
// item_type from its own table in parallel.
async function hydrateSavedItems(items: SavedItem[]) {
  const byType = items.reduce<Record<SavedItemType, string[]>>(
    (acc, item) => {
      acc[item.item_type] = [...(acc[item.item_type] ?? []), item.item_id];
      return acc;
    },
    { opportunity: [], event: [], project: [], resource: [], benefit: [] },
  );

  const [opportunities, events, projects, resources, benefits] = await Promise.all([
    byType.opportunity.length
      ? supabase.from("opportunities").select("*").in("id", byType.opportunity)
      : Promise.resolve({ data: [] }),
    byType.event.length
      ? supabase.from("events").select("*").in("id", byType.event)
      : Promise.resolve({ data: [] }),
    byType.project.length
      ? supabase.from("projects").select("*").in("id", byType.project)
      : Promise.resolve({ data: [] }),
    byType.resource.length
      ? supabase.from("resources").select("*").in("id", byType.resource)
      : Promise.resolve({ data: [] }),
    byType.benefit.length
      ? supabase.from("benefits").select("*").in("id", byType.benefit)
      : Promise.resolve({ data: [] }),
  ]);

  const maps: Record<SavedItemType, Map<string, Record<string, unknown>>> = {
    opportunity: new Map((opportunities.data ?? []).map((r: Record<string, unknown>) => [String(r.id), r])),
    event: new Map((events.data ?? []).map((r: Record<string, unknown>) => [String(r.id), r])),
    project: new Map((projects.data ?? []).map((r: Record<string, unknown>) => [String(r.id), r])),
    resource: new Map((resources.data ?? []).map((r: Record<string, unknown>) => [String(r.id), r])),
    benefit: new Map((benefits.data ?? []).map((r: Record<string, unknown>) => [String(r.id), r])),
  };

  return items.flatMap((saved) => {
    const record = maps[saved.item_type].get(saved.item_id);
    return record ? [{ saved, record }] : [];
  });
}

export default function SavedPage() {
  const { session } = useAuth();
  const userId = session?.user.id;

  const [savedItems, setSavedItems] = useState<SavedItem[] | null>(null);
  const [hydrated, setHydrated] = useState<{ saved: SavedItem; record: Record<string, unknown> }[]>([]);
  const [filter, setFilter] = useState<SavedItemType | "all">("all");

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    supabase
      .from("saved_items")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .then(async ({ data }) => {
        if (cancelled) return;
        const items = (data as SavedItem[]) ?? [];
        setSavedItems(items);
        const rows = await hydrateSavedItems(items);
        if (!cancelled) setHydrated(rows);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const filtered = useMemo(
    () => (filter === "all" ? hydrated : hydrated.filter((r) => r.saved.item_type === filter)),
    [hydrated, filter],
  );

  async function unsave(saved: SavedItem) {
    setHydrated((prev) => prev.filter((r) => r.saved.id !== saved.id));
    await supabase.from("saved_items").delete().eq("id", saved.id);
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <PageContainer>
          <EmptyState
            icon={Bookmark}
            title="Sign in to see your saved items"
            description="Bookmarks you make across opportunities, events, projects, resources, and benefits show up here."
          />
        </PageContainer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Saved</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your saved items
          </h1>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Button
              key={f.key}
              size="sm"
              variant={filter === f.key ? "default" : "outline"}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </Button>
          ))}
        </div>

        {savedItems === null && (
          <p className="text-sm text-muted-foreground">Loading…</p>
        )}

        {savedItems !== null && filtered.length === 0 && (
          <EmptyState
            icon={Bookmark}
            title={filter === "all" ? "Nothing saved yet" : `No saved ${filter}s`}
            description="Use the bookmark icon on any card to save it here for later."
          />
        )}

        {filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map(({ saved, record }) => {
              switch (saved.item_type) {
                case "opportunity":
                  return (
                    <SavedItemSlot key={saved.id} label={String(record.title ?? "Item")} onUnsave={() => unsave(saved)}>
                      <OpportunityCard opportunity={record as never} />
                    </SavedItemSlot>
                  );
                case "event":
                  return (
                    <SavedItemSlot key={saved.id} label={String(record.title ?? "Item")} onUnsave={() => unsave(saved)}>
                      <EventCard event={record as never} />
                    </SavedItemSlot>
                  );
                case "project":
                  return (
                    <SavedItemSlot key={saved.id} label={String(record.title ?? "Item")} onUnsave={() => unsave(saved)}>
                      <ProjectCard project={record as never} />
                    </SavedItemSlot>
                  );
                case "benefit":
                  return (
                    <SavedItemSlot key={saved.id} label={String(record.benefit ?? "Benefit")} onUnsave={() => unsave(saved)}>
                      <BenefitCard benefit={record as never} onCheckEligibility={() => {}} />
                    </SavedItemSlot>
                  );
                case "resource":
                  return (
                    <div key={saved.id} className="sm:col-span-2 lg:col-span-3">
                      <SavedItemSlot label={String(record.title ?? "Item")} onUnsave={() => unsave(saved)}>
                        <ResourceRow resource={record as never} />
                      </SavedItemSlot>
                    </div>
                  );
                default:
                  return null;
              }
            })}
          </div>
        )}
      </PageContainer>
    </div>
  );
}
