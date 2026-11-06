import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/shared/lib/utils"

const typographyVariants = cva("", {
  variants: {
    variant: {
      h1: "text-4xl font-bold text-foreground",
      h2: "text-3xl font-bold text-foreground",
      h3: "text-2xl font-bold text-foreground",
      h4: "text-xl font-bold text-foreground",
      subtitle: "text-lg font-semibold text-foreground",
      body: "text-sm text-foreground",
      bodyLarge: "text-base text-foreground",
      caption: "text-xs text-muted-foreground",
      muted: "text-sm text-muted-foreground",
      destructive: "text-sm text-destructive font-medium",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    variant: "body",
    align: "left",
  },
})

export interface TypographyProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "div" | "label"
  children: React.ReactNode
}

const Typography = React.forwardRef<HTMLElement, TypographyProps>(
  ({ className, variant, align, as, children, ...props }, ref) => {
    const Component = as || getDefaultElement(variant)

    return React.createElement(
      Component,
      {
        className: cn(typographyVariants({ variant, align, className })),
        ref,
        ...props,
      },
      children
    )
  }
)

Typography.displayName = "Typography"

function getDefaultElement(
  variant: VariantProps<typeof typographyVariants>["variant"]
): "h1" | "h2" | "h3" | "h4" | "p" | "span" {
  switch (variant) {
    case "h1":
      return "h1"
    case "h2":
      return "h2"
    case "h3":
      return "h3"
    case "h4":
      return "h4"
    case "subtitle":
      return "p"
    default:
      return "p"
  }
}

export { Typography, typographyVariants }
