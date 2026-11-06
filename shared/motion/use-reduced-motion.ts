"use client";

import { useReducedMotion as useMotionReducedMotion } from "@/shared/motion/react";

export function usePrefersReducedMotion(): boolean {
  return useMotionReducedMotion() ?? false;
}
