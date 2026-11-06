import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/shared/lib/utils"
import { Button, buttonVariants } from "./button"

const brandButtonVariants = cva("", {
  variants: {
    variant: {
      primary:
        "bg-[linear-gradient(90deg,#4f46e5_0%,#7c3aed_100%)] text-white shadow-[0_10px_24px_rgba(79,70,229,0.28)] hover:brightness-105 border-0",
      secondary: "bg-brand-secondary hover:bg-brand-secondary/90 text-brand-secondary-foreground",
      outline: "border-brand-primary text-brand-primary hover:bg-brand-primary/10",
      ghost: "text-brand-primary hover:bg-brand-primary/10",
    },
    fullWidth: {
      true: "w-full",
      false: "",
    },
  },
  defaultVariants: {
    variant: "primary",
    fullWidth: false,
  },
})

export interface BrandButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof brandButtonVariants> {
  loading?: boolean
  loadingText?: string
  size?: VariantProps<typeof buttonVariants>["size"]
  disabled?: boolean
  children?: React.ReactNode
}

const BrandButton = React.forwardRef<HTMLButtonElement, BrandButtonProps>(
  (
    {
      className,
      variant,
      fullWidth,
      loading = false,
      loadingText,
      children,
      disabled,
      size,
      ...props
    },
    ref
  ) => {
    return (
      <Button
        variant={variant === "outline" || variant === "ghost" ? "outline" : "default"}
        size={size}
        className={cn(brandButtonVariants({ variant, fullWidth, className }))}
        disabled={disabled || loading}
        ref={ref}
        {...props}
      >
        {loading ? loadingText || "Cargando..." : children}
      </Button>
    )
  }
)

BrandButton.displayName = "BrandButton"

export { BrandButton, brandButtonVariants }
