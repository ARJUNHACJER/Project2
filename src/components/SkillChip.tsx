export function SkillChip({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground">
      {label}
    </span>
  );
}
