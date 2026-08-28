import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Eye, EyeOff, FileQuestion } from "lucide-react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/EmptyState";
import { PublishBadge, SourceBadge } from "@/components/StatusBadge";
import { AdminRecordSheet } from "@/components/admin/AdminRecordSheet";
import { supabase } from "@/lib/supabase";
import type { AdminEntityConfig } from "@/types/admin";

type Source = "admin" | "adzuna" | "other";

function asSource(value: unknown): Source {
  return value === "admin" || value === "adzuna" ? value : "other";
}

function formatCell(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

export function AdminTable({ config }: { config: AdminEntityConfig }) {
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Record<string, unknown> | null>(null);

  async function refresh() {
    const { data, error } = await supabase
      .from(config.table)
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      setError(true);
      return;
    }
    setRows(data ?? []);
  }

  useEffect(() => {
    setRows(null);
    setError(false);
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.key]);

  async function handleSave(values: Record<string, unknown>) {
    if (editingRecord) {
      await supabase.from(config.table).update(values).eq("id", editingRecord.id);
    } else {
      await supabase.from(config.table).insert(values);
    }
    await refresh();
  }

  async function handleDelete(row: Record<string, unknown>) {
    if (!window.confirm(`Delete this ${config.singular.toLowerCase()}? This can't be undone.`)) {
      return;
    }
    await supabase.from(config.table).delete().eq("id", String(row.id));
    await refresh();
  }

  async function togglePublish(row: Record<string, unknown>) {
    await supabase
      .from(config.table)
      .update({ published: !row.published })
      .eq("id", String(row.id));
    await refresh();
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">{config.label}</h2>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => {
            setEditingRecord(null);
            setSheetOpen(true);
          }}
        >
          <Plus size={14} />
          New {config.singular.toLowerCase()}
        </Button>
      </div>

      {rows === null && !error && (
        <p className="text-sm text-muted-foreground">Loading…</p>
      )}

      {error && (
        <EmptyState
          icon={FileQuestion}
          title={`Couldn't load ${config.label.toLowerCase()}`}
          description="Something went wrong reaching the database. Try refreshing the page."
        />
      )}

      {rows !== null && rows.length === 0 && (
        <EmptyState
          icon={FileQuestion}
          title={`No ${config.label.toLowerCase()} yet`}
          description={`Create the first ${config.singular.toLowerCase()} to get started.`}
          actionLabel={`New ${config.singular.toLowerCase()}`}
          onAction={() => {
            setEditingRecord(null);
            setSheetOpen(true);
          }}
        />
      )}

      {rows !== null && rows.length > 0 && (
        <div className="overflow-x-auto rounded-sm border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                {config.columns.map((col) => (
                  <TableHead key={col.key}>{col.label}</TableHead>
                ))}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow
                  key={String(row.id)}
                  className={
                    config.hasSourceBadge && row.source && row.source !== "admin"
                      ? "bg-muted/30"
                      : undefined
                  }
                >
                  {config.columns.map((col) => {
                    if (col.key === "published") {
                      return (
                        <TableCell key={col.key}>
                          <PublishBadge published={!!row.published} />
                        </TableCell>
                      );
                    }
                    if (col.key === "source" && config.hasSourceBadge) {
                      return (
                        <TableCell key={col.key}>
                          <SourceBadge source={asSource(row.source)} />
                        </TableCell>
                      );
                    }
                    return <TableCell key={col.key}>{formatCell(row[col.key])}</TableCell>;
                  })}
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      {config.hasPublishToggle && (
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={row.published ? "Unpublish" : "Publish"}
                          onClick={() => togglePublish(row)}
                          disabled={Boolean(config.hasSourceBadge && row.source && row.source !== "admin")}
                        >
                          {row.published ? <EyeOff size={14} /> : <Eye size={14} />}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${formatCell(row.title ?? row.full_name ?? row.provider)}`}
                        onClick={() => {
                          setEditingRecord(row);
                          setSheetOpen(true);
                        }}
                        disabled={Boolean(config.hasSourceBadge && row.source && row.source !== "admin")}
                      >
                        <Pencil size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${formatCell(row.title ?? row.full_name ?? row.provider)}`}
                        onClick={() => handleDelete(row)}
                        disabled={Boolean(config.hasSourceBadge && row.source && row.source !== "admin")}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {config.hasSourceBadge && (
        <p className="mt-3 text-xs text-muted-foreground">
          Rows synced from external sources are read-only here — edit them at
          the source, or override by creating an admin-authored replacement.
          Only admin-authored rows can be edited, published, or deleted from
          this table.
        </p>
      )}

      <AdminRecordSheet
        config={config}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        record={editingRecord}
        onSave={handleSave}
      />
    </div>
  );
}
