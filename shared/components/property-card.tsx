"use client";

import Link from "next/link";
import { cn } from "@/shared/lib/cn";
import { PortalCard } from "./ui/portal-card";

export type PropertyCardData = {
  id: string;
  title: string;
  address: string;
  statusLabel: string;
  statusTone?: "active" | "draft" | "paused";
  thumbnailGradient?: string;
};

type PropertyCardProps = {
  property: PropertyCardData;
  href: string;
  className?: string;
};

const toneClasses = {
  active: "bg-success/15 text-success",
  draft: "bg-muted text-muted-foreground",
  paused: "bg-primary-soft text-primary",
} as const;

export function PropertyCard({ property, href, className }: PropertyCardProps) {
  const tone = property.statusTone ?? "active";

  return (
    <Link href={href} className={cn("block outline-none", className)}>
      <PortalCard
        interactive
        className="overflow-hidden p-0 focus-within:ring-2 focus-within:ring-ring"
      >
        <div
          className={cn(
            "h-28 w-full bg-gradient-to-br from-primary/90 to-primary-soft",
            property.thumbnailGradient,
          )}
          aria-hidden
        />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate text-base font-semibold text-foreground">
                {property.title}
              </h3>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {property.address}
              </p>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium",
                toneClasses[tone],
              )}
            >
              {property.statusLabel}
            </span>
          </div>
          <p className="mt-4 text-xs font-medium text-primary">
            Ver detalle →
          </p>
        </div>
      </PortalCard>
    </Link>
  );
}
