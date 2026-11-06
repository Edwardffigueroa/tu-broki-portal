"use client";

import { cn } from "@/shared/lib/cn";
import { TabPanel } from "@/shared/motion/tab-panel";

const tabs = [
  { key: "properties", label: "Inmuebles" },
  { key: "activity", label: "Actividad" },
] as const;

export type HubTabKey = (typeof tabs)[number]["key"];

type HubTabsProps = {
  active: HubTabKey;
  onChange: (key: HubTabKey) => void;
  panels: Record<HubTabKey, React.ReactNode>;
};

export function HubTabs({ active, onChange, panels }: HubTabsProps) {
  return (
    <div className="mt-8">
      <div
        role="tablist"
        aria-label="Secciones del portal"
        className="inline-flex rounded-[var(--radius-lg)] bg-muted p-1"
      >
        {tabs.map((tab) => {
          const selected = active === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.key)}
              className={cn(
                "relative rounded-[var(--radius-md)] px-4 py-2 text-sm font-semibold transition-[color,background-color] duration-[var(--duration-fast)]",
                selected
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="mt-6">
        <TabPanel activeKey={active} panels={panels} />
      </div>
    </div>
  );
}
