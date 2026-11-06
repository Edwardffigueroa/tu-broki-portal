"use client";

import { motion, useReducedMotion } from "@/shared/motion/react";
import { cn } from "@/shared/lib/cn";
import { DURATION, EASE_OUT } from "@/shared/motion/tokens";

type HubHeaderProps = {
  greeting: string;
  subtitle?: string;
  avatarInitials?: string;
  className?: string;
};

export function HubHeader({
  greeting,
  subtitle,
  avatarInitials = "TB",
  className,
}: HubHeaderProps) {
  const reduce = useReducedMotion();

  return (
    <header
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-xl)] bg-primary px-6 py-8 text-primary-foreground",
        "shadow-[var(--shadow-lift)]",
        className,
      )}
    >
      <motion.div
        className="pointer-events-none absolute -right-8 -top-12 size-40 rounded-full bg-white/10 blur-2xl"
        aria-hidden
        animate={
          reduce
            ? { opacity: 0.35 }
            : { opacity: [0.25, 0.4, 0.25], transform: ["scale(1)", "scale(1.05)", "scale(1)"] }
        }
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <div className="relative flex items-start justify-between gap-4">
        <motion.div
          initial={reduce ? undefined : { opacity: 0, transform: "translateY(8px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ duration: DURATION.page, ease: EASE_OUT }}
        >
          <p className="text-sm font-medium text-primary-foreground/80">
            Tu espacio
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {greeting}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-md text-sm leading-relaxed text-primary-foreground/85">
              {subtitle}
            </p>
          ) : null}
        </motion.div>
        <motion.div
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-semibold ring-2 ring-white/25 backdrop-blur-sm"
          initial={reduce ? undefined : { opacity: 0, transform: "scale(0.92)" }}
          animate={{ opacity: 1, transform: "scale(1)" }}
          transition={{ duration: DURATION.ui, ease: EASE_OUT, delay: 0.06 }}
          aria-hidden
        >
          {avatarInitials}
        </motion.div>
      </div>
    </header>
  );
}
