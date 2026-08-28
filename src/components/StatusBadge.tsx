interface StatusBadgeProps {
  label: string;
  tone?: "neutral" | "success" | "warning" | "info";
}

const TONE_STYLES: Record<NonNullable<StatusBadgeProps["tone"]>, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-emerald-500/10 text-emerald-600",
  warning: "bg-amber-500/10 text-amber-600",
  info: "bg-sky-500/10 text-sky-600",
};

export function StatusBadge({ label, tone = "neutral" }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wide ${TONE_STYLES[tone]}`}
    >
      {label}
    </span>
  );
}

/** Opportunity-specific: distinguishes admin-authored rows from synced ones. */
export function SourceBadge({ source }: { source: "admin" | "adzuna" | "other" }) {
  if (source === "admin") {
    return <StatusBadge label="Admin-authored" tone="info" />;
  }
  if (source === "adzuna") {
    return <StatusBadge label="Synced · Adzuna" tone="neutral" />;
  }
  return <StatusBadge label="Synced · Other" tone="neutral" />;
}

export function PublishBadge({ published }: { published: boolean }) {
  return (
    <StatusBadge label={published ? "Published" : "Draft"} tone={published ? "success" : "warning"} />
  );
}
