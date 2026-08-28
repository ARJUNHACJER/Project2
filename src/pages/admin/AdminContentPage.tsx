import { useParams, Link, Navigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { PageContainer } from "@/components/layout/PageContainer";
import { RequireAdmin } from "@/components/admin/RequireAdmin";
import { AdminTable } from "@/components/admin/AdminTable";
import { ADMIN_ENTITIES } from "@/lib/adminConfig";
import type { AdminEntityKey } from "@/types/admin";

function AdminContentInner() {
  const { entityKey } = useParams<{ entityKey: string }>();
  const config = ADMIN_ENTITIES[entityKey as AdminEntityKey];

  if (!config) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <PageContainer>
        <Link to="/admin" className="text-xs text-muted-foreground hover:text-foreground">
          ← Admin dashboard
        </Link>
        <div className="mb-6 mt-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {config.label}
          </h1>
        </div>
        <AdminTable config={config} />
      </PageContainer>
    </div>
  );
}

export default function AdminContentPage() {
  return (
    <RequireAdmin>
      <AdminContentInner />
    </RequireAdmin>
  );
}
