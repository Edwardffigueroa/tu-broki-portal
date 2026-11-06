"use client";

import { toast } from "sonner";

export const portalToast = {
  success(message: string) {
    toast.success(message, {
      duration: 3200,
      classNames: {
        toast:
          "portal-toast !rounded-[var(--radius-md)] !border-border !bg-card !text-foreground !shadow-[var(--shadow-lift)]",
        title: "!text-sm !font-medium",
        icon: "!text-success",
      },
    });
  },
  message(message: string) {
    toast(message, {
      duration: 2800,
      classNames: {
        toast:
          "portal-toast !rounded-[var(--radius-md)] !border-border !bg-card !text-foreground !shadow-[var(--shadow-soft)]",
      },
    });
  },
};
