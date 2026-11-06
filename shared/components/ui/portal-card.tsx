import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type PortalCardProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  interactive?: boolean;
};

export function PortalCard({
  children,
  className,
  interactive,
  ...props
}: PortalCardProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] bg-card text-card-foreground border border-border/80",
        "shadow-[var(--shadow-soft)]",
        interactive && "portal-card-hover cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
