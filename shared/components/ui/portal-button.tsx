"use client";

import { motion, useReducedMotion } from "@/shared/motion/react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/cn";
import { DURATION, EASE_OUT } from "@/shared/motion/tokens";

type PortalButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
};

export function PortalButton({
  children,
  className,
  variant = "primary",
  size = "md",
  disabled,
  ...props
}: PortalButtonProps) {
  const reduce = useReducedMotion();

  const variants = {
    primary:
      "bg-primary text-primary-foreground shadow-[var(--shadow-soft)] hover:brightness-[1.03]",
    secondary:
      "bg-card text-foreground border border-border hover:bg-muted",
    ghost: "bg-transparent text-primary hover:bg-primary-soft",
  };

  const sizes = {
    md: "h-11 px-5 text-sm font-semibold rounded-[var(--radius-md)]",
    lg: "h-12 px-6 text-base font-semibold rounded-[var(--radius-lg)]",
  };

  return (
    <motion.button
      type="button"
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-[filter,opacity] duration-[var(--duration-fast)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      whileTap={
        reduce || disabled
          ? undefined
          : { transform: "scale(0.97)" }
      }
      transition={{ duration: DURATION.press, ease: EASE_OUT }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
