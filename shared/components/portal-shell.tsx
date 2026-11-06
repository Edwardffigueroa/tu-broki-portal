import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";

type PortalShellProps = {
  children: ReactNode;
  className?: string;
};

/** Max-width owner layout — airy, not CRM-dense */
export function PortalShell({ children, className }: PortalShellProps) {
  return (
    <div className="min-h-dvh bg-background">
      <div
        className={cn(
          "mx-auto w-full max-w-2xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
