"use client";

import { motion, useReducedMotion } from "@/shared/motion/react";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT, enterBelow } from "./tokens";

type PageTransitionProps = {
  children: ReactNode;
  className?: string;
};

/** Bridges route content — spatial consistency, occasional tier */
export function PageTransition({ children, className }: PageTransitionProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? enterBelow.show : enterBelow.hidden}
      animate={enterBelow.show}
      transition={{
        duration: reduce ? DURATION.press : DURATION.page,
        ease: EASE_OUT,
      }}
    >
      {children}
    </motion.div>
  );
}
