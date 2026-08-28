import { useEffect, useMemo, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search as SearchIcon } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/EmptyState";
import { supabase } from "@/lib/supabase";

// Mirrors the category set already used in the Cmd+K command palette from
// Part 1/2. If your palette's categories differ, update CATEGORIES and the
// queries below to match — this page is meant to be the "view all results"
// expansion of that same search, not a separate search implementation.
type Category = "Career" | "Opportunities" | "Projects" | "Benefits" | "Resources" | "Events";
const CATEGORIES: Category[] = [
  "Career",
  "Opportunities",
  "Projects",
  "Benefits",
  "Resources",
  "Events",
];

interface CareerSearchRow { id: string; slug: string; title: string; summary: string | null }
interface OpportunitySearchRow { id: string; title: string; category: string | null }
interface ProjectSearchRow { id: string; title: string; difficulty: string | null }
interface BenefitSearchRow { id: string; provider: string | null; benefit: string }
interface ResourceSearchRow { id: string; title: string; category: string | null }
interface EventSearchRow { id: string; title: string; venue: string | null }

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  category: Category;
}

async function runSearch(query: string): Promise<SearchResult[]> {
  if (!query.trim()) return [];
  const like = `%${query}%`;

  const [career, opportunities, projects, benefits, resources, events] = await Promise.all([
    supabase.from("career_paths").select("id, slug, title, summary").ilike("title", like).limit(10),
    supabase.from("opportunities").select("id, title, category").ilike("title", like).limit(10),
    supabase.from("projects").select("id, title, difficulty").ilike("title", like).limit(10),
    supabase.from("benefits").select("id, provider, benefit").ilike("benefit", like).limit(10),
    supabase.from("resources").select("id, title, category").ilike("title", like).limit(10),
    supabase.from("events").select("id, title, venue").ilike("title", like).limit(10),
  ]);

  const results: SearchResult[] = [
    ...(career.data ?? []).map((r: CareerSearchRow) => ({
      id: r.id,
      title: r.title,
      subtitle: r.summary ?? "",
      href: `/career/${r.slug}`,
      category: "Career" as const,
    })),
    ...(opportunities.data ?? []).map((r: OpportunitySearchRow) => ({
      id: r.id,
      title: r.title,
      subtitle: r.category ?? "",
      href: `/opportunities/${r.id}`,
      category: "Opportunities" as const,
    })),
    ...(projects.data ?? []).map((r: ProjectSearchRow) => ({
      id: r.id,
      title: r.title,
      subtitle: r.difficulty ?? "",
      href: `/projects/${r.id}`,
      category: "Projects" as const,
    })),
    ...(benefits.data ?? []).map((r: BenefitSearchRow) => ({
      id: r.id,
      title: r.benefit,
      subtitle: r.provider ?? "",
      href: `/benefits?id=${r.id}`,
      category: "Benefits" as const,
    })),
    ...(resources.data ?? []).map((r: ResourceSearchRow) => ({
      id: r.id,
      title: r.title,
      subtitle: r.category ?? "",
      href: `/resources?id=${r.id}`,
      category: "Resources" as const,
    })),
    ...(events.data ?? []).map((r: EventSearchRow) => ({
      id: r.id,
      title: r.title,
      subtitle: r.venue ?? "",
      href: `/campus/events/${r.id}`,
      category: "Events" as const,
    })),
  ];

  return results;
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");

  useEffect(() => {
    const trimmed = query.trim();
    setSearchParams(trimmed ? { q: trimmed } : {}, { replace: true });

    if (!trimmed) {
      setResults([]);
      return;
    }
    let cancelled = false;
    const timeout = setTimeout(() => {
      runSearch(trimmed).then((r) => {
        if (!cancelled) setResults(r);
      });
    }, 250); // debounce so every keystroke doesn't fire six queries

    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const grouped = useMemo(() => {
    const source = results ?? [];
    const filtered = activeCategory === "All" ? source : source.filter((r) => r.category === activeCategory);
    return CATEGORIES.map((cat) => ({
      category: cat,
      items: filtered.filter((r) => r.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [results, activeCategory]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <div className="mb-6">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Search</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Search everything
          </h1>
        </div>

        <div className="relative mb-4 max-w-xl">
          <SearchIcon
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search career paths, opportunities, projects…"
            className="pl-9"
            autoFocus
            aria-label="Search"
          />
        </div>

        {results && results.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory("All")}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === "All"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({results.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = results.filter((r) => r.category === cat).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeCategory === cat
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        )}

        {!query.trim() && (
          <EmptyState
            icon={SearchIcon}
            title="Start typing to search"
            description="Search across career paths, opportunities, projects, benefits, resources, and events."
          />
        )}

        {query.trim() && results !== null && results.length === 0 && (
          <EmptyState
            icon={SearchIcon}
            title={`No results for "${query}"`}
            description="Try a different term, or check your spelling."
          />
        )}

        {grouped.map((group) => (
          <div key={group.category} className="mb-8">
            <h2 className="mb-3 text-sm font-semibold text-muted-foreground">
              {group.category}
            </h2>
            <div className="rounded-sm border border-border">
              {group.items.map((item) => (
                <Link
                  key={`${item.category}-${item.id}`}
                  to={item.href}
                  className="flex items-center justify-between border-b border-border px-4 py-3 last:border-0 hover:bg-muted/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.title}</p>
                    {item.subtitle && (
                      <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </PageContainer>
    </div>
  );
}
