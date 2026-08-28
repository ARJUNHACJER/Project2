import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { EntityCard } from "@/components/cards/EntityCard";
import { RequireAdmin } from "@/components/admin/RequireAdmin";
import { ADMIN_ENTITIES, ADMIN_ENTITY_ORDER } from "@/lib/adminConfig";
import { supabase } from "@/lib/supabase";

function AdminDashboardInner() {
  const [pendingCounts, setPendingCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      ADMIN_ENTITY_ORDER.filter((key) => ADMIN_ENTITIES[key].hasPublishToggle).map((key) =>
        supabase
          .from(ADMIN_ENTITIES[key].table)
          .select("id", { count: "exact", head: true })
          .eq("published", false)
          .then(({ count }) => [key, count ?? 0] as const),
      ),
    ).then((entries) => {
      if (cancelled) return;
      setPendingCounts(Object.fromEntries(entries));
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
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Admin</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Content dashboard
          </h1>
          <p className="mt-2 text-muted-foreground">
            Pending review counts and management for every content type.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ADMIN_ENTITY_ORDER.map((key) => {
            const config = ADMIN_ENTITIES[key];
            const pending = pendingCounts[key];
            return (
              <Link key={key} to={`/admin/${key}`}>
                <EntityCard className="flex flex-col gap-2 hover:border-primary">
                  <h2 className="text-sm font-semibold">{config.label}</h2>
                  {config.hasPublishToggle ? (
                    <p className="font-mono text-2xl font-semibold">
                      {pending === undefined ? "—" : pending}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground">Manage users</p>
                  )}
                  {config.hasPublishToggle && (
                    <p className="text-xs text-muted-foreground">pending review</p>
                  )}
                </EntityCard>
              </Link>
            );
          })}
        </div>
      </PageContainer>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <RequireAdmin>
      <AdminDashboardInner />
    </RequireAdmin>
  );
}
