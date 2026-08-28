import type { ComponentType } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { EntityCard } from "@/components/cards/EntityCard";

export function CareerCardSkeleton() {
  return (
    <EntityCard className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-9 rounded-sm" />
        <Skeleton className="h-4 w-32" />
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
      <div className="mt-auto flex gap-1.5 pt-1">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
    </EntityCard>
  );
}

export function ProjectCardSkeleton() {
  return (
    <EntityCard className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-sm" />
          <Skeleton className="h-4 w-28" />
        </div>
        <Skeleton className="h-4 w-16 rounded-full" />
      </div>
      <div className="flex gap-1.5">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="mt-auto flex gap-1.5 border-t border-border pt-3">
        <Skeleton className="h-5 w-12 rounded-sm" />
        <Skeleton className="h-5 w-12 rounded-sm" />
      </div>
    </EntityCard>
  );
}

export function BenefitCardSkeleton() {
  return (
    <EntityCard className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-sm" />
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-28" />
          </div>
        </div>
        <Skeleton className="h-4 w-20 rounded-full" />
      </div>
      <Skeleton className="h-3 w-full" />
      <div className="mt-auto border-t border-border pt-3">
        <Skeleton className="h-3 w-32" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-8 flex-1 rounded-sm" />
        <Skeleton className="h-8 flex-1 rounded-sm" />
      </div>
    </EntityCard>
  );
}

export function ResourceRowSkeleton() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 last:border-0">
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-64" />
      </div>
      <Skeleton className="h-5 w-16 rounded-full" />
    </div>
  );
}

export function CardGridSkeleton({
  Skel,
  count = 6,
}: {
  Skel: ComponentType;
  count?: number;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <Skel key={i} />
      ))}
    </div>
  );
}
