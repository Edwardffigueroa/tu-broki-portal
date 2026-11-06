"use client";

import { motion, useReducedMotion } from "@/shared/motion/react";
import type { ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { DURATION, EASE_OUT } from "@/shared/motion/tokens";
import { PortalButton } from "./ui/portal-button";

type EmptyStateProps = {
  icon?: ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
};

/** Delight budget — first-time / rare empty views */
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}: EmptyStateProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={cn(
        "flex flex-col items-center text-center px-6 py-14 max-w-md mx-auto",
        className,
      )}
      initial={
        reduce
          ? { opacity: 1 }
          : { opacity: 0, transform: "translateY(12px) scale(0.97)" }
      }
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      transition={{ duration: DURATION.page, ease: EASE_OUT }}
    >
      <motion.div
        className="mb-5 flex size-16 items-center justify-center rounded-[var(--radius-xl)] bg-primary-soft text-primary"
        initial={reduce ? undefined : { transform: "scale(0.92)" }}
        animate={{ transform: "scale(1)" }}
        transition={{
          duration: DURATION.ui,
          ease: EASE_OUT,
          delay: reduce ? 0 : 0.08,
        }}
        aria-hidden
      >
        {icon ?? (
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          >
            <path d="M3 9.5 12 4l9 5.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z" />
            <path d="M9 21V12h6v9" />
          </svg>
        )}
      </motion.div>
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {actionLabel && onAction ? (
        <div className="mt-8">
          <PortalButton size="lg" onClick={onAction}>
            {actionLabel}
          </PortalButton>
        </div>
      ) : null}
    </motion.div>
  );
}
