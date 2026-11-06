# Visual & motion — customer portal v1

Internal reference for scaffold agents. Not user-facing docs.

## Design system

| Token | Value / intent |
| --- | --- |
| Primary | `#4f46e5` / `oklch(0.511 0.222 274)` — TuBroki indigo |
| Background | Warm off-white `oklch(0.985 0.008 85)` |
| Radius | 10–28px (`--radius-md` … `--radius-xl`) — soft, owner-friendly |
| Layout | Dashboard: sidebar 260px + `max-w-6xl` content. Login split (form + indigo panel). |
| Typography | Geist, semibold titles, relaxed muted body |
| Depth | `--shadow-soft` / `--shadow-lift`, no harsh borders |

## Motion (animate skill)

| Surface | Purpose | Tool | Notes |
| --- | --- | --- | --- |
| Page enter | Prevent jarring change | Motion, translateY+opacity | 280ms ease-out |
| List cards | Stagger legibility | StaggerList 50ms | composite transform |
| Tabs | State indication | TabPanel AnimatePresence | 220ms |
| Button | Feedback | whileTap scale(0.97) | 140ms |
| Empty state | Delight (rare) | scale 0.97→1 | |
| Toast | Feedback | Sonner bottom-center | no custom keyframes |
| Card hover | Fine pointer only | CSS translateY | gated `@media (hover)` |

Reduced motion: global CSS short-circuit + `useReducedMotion()` in Motion components.

## Adoption

```tsx
import { PageTransition, StaggerList, StaggerItem, TabPanel } from "@/shared/motion";
import { PortalShell, HubHeader, PropertyCard, EmptyState, LoginScreen } from "@/shared/components/...";
```
