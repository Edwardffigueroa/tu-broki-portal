"use client";

import { motion, useReducedMotion } from "@/shared/motion/react";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT, STAGGER, enterBelow } from "./tokens";

type StaggerListProps = {
  children: ReactNode;
  className?: string;
};

export function StaggerList({ children, className }: StaggerListProps) {
  const reduce = useReducedMotion();

  return (
    <motion.ul
      className={className}
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: reduce ? 0 : STAGGER.list,
            delayChildren: reduce ? 0 : 0.04,
          },
        },
      }}
    >
      {children}
    </motion.ul>
  );
}

type StaggerItemProps = {
  children: ReactNode;
  className?: string;
};

export function StaggerItem({ children, className }: StaggerItemProps) {
  const reduce = useReducedMotion();

  return (
    <motion.li
      className={className}
      variants={{
        hidden: reduce ? enterBelow.show : enterBelow.hidden,
        show: {
          ...enterBelow.show,
          transition: { duration: DURATION.ui, ease: EASE_OUT },
        },
      }}
    >
      {children}
    </motion.li>
  );
}
