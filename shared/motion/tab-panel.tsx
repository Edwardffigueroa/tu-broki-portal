import type { ReactNode } from 'react'

type TabPanelProps = {
  activeKey: string
  panels: Record<string, ReactNode>
  className?: string
}

/** Instant panel swap — no enter/exit motion on tab changes. */
export function TabPanel({ activeKey, panels, className }: TabPanelProps) {
  return <div className={className}>{panels[activeKey] ?? null}</div>
}
