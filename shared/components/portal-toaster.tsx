"use client";

import { Toaster } from "sonner";
import { usePrefersReducedMotion } from "@/shared/motion/use-reduced-motion";

/** Success toasts — slide from bottom, symmetric exit (Sonner + reduced motion) */
export function PortalToaster() {
  const reduce = usePrefersReducedMotion();

  return (
    <Toaster
      position="bottom-center"
      expand={false}
      richColors={false}
      closeButton={false}
      visibleToasts={3}
      toastOptions={{
        unstyled: false,
        duration: reduce ? 2000 : 3200,
      }}
      offset={16}
      mobileOffset={16}
    />
  );
}
