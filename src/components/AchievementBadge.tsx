import { Award, BadgeCheck } from "lucide-react";
import type { Achievement } from "@/types/admin";

export function AchievementBadge({ achievement }: { achievement: Achievement }) {
  const Icon = achievement.kind === "certificate" ? BadgeCheck : Award;
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700"
      title={achievement.issuer ? `Issued by ${achievement.issuer}` : undefined}
    >
      <Icon size={13} aria-hidden />
      {achievement.title}
    </span>
  );
}
