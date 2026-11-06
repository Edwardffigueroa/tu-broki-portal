/** Soft motion tokens — subtle, ease-out, short distances */

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

export const DURATION = {
  press: 0.12,
  ui: 0.2,
  page: 0.24,
  toast: 0.22,
  spring: 0.35,
} as const

export const STAGGER = {
  list: 0.035,
  children: 0.028,
  slow: 0.05,
} as const

/** Soft entrance — tiny Y, no drama */
export const enterBelow = {
  hidden: { opacity: 0, transform: 'translateY(6px)' },
  show: { opacity: 1, transform: 'translateY(0px)' },
} as const

export const enterScale = {
  hidden: { opacity: 0, transform: 'translateY(4px) scale(0.99)' },
  show: { opacity: 1, transform: 'translateY(0px) scale(1)' },
} as const

export const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
} as const

export const slideDock = {
  hidden: { opacity: 0, transform: 'translateY(10px)' },
  show: { opacity: 1, transform: 'translateY(0px)' },
} as const

export const transitionUi = {
  duration: DURATION.ui,
  ease: EASE_OUT,
} as const

export const transitionPage = {
  duration: DURATION.page,
  ease: EASE_OUT,
} as const
