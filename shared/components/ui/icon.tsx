import { cn } from '@/shared/lib/utils'

type IconProps = {
  name: string
  className?: string
  filled?: boolean
  size?: number
}

/** Material Symbols Outlined — keep `name` as the glyph id (e.g. apartment). */
export function Icon({ name, className, filled = false, size }: IconProps) {
  return (
    <span
      className={cn('material-symbols-outlined leading-none', className)}
      style={{
        fontVariationSettings: filled ? "'FILL' 1, 'wght' 500" : "'FILL' 0, 'wght' 400",
        fontSize: size ? `${size}px` : undefined,
      }}
      aria-hidden
    >
      {name}
    </span>
  )
}
