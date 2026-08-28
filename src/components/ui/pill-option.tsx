import { cn } from "@/lib/utils";

export function PillOption({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition-colors",
        selected
          ? "border-primary bg-primary-tint text-primary"
          : "border-border bg-surface text-foreground hover:border-primary"
      )}
    >
      {label}
    </button>
  );
}
