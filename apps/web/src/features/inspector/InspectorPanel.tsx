import { useEffect, useState } from "react";
import { cn } from "../../lib/utils";
import { useUIStore } from "../../store";
import type { InspectorTab } from "../../store";
import { ResizeHandle } from "../../components/ResizeHandle";
import { EmptyState } from "../../components/EmptyState";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../components/ui/tabs";

// ── Types ─────────────────────────────────────────────────────────────────────

interface TabConfig {
  value: InspectorTab;
  label: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const TABS: TabConfig[] = [
  { value: "details", label: "Details" },
  { value: "agents", label: "Agents" },
  { value: "runs", label: "Runs" },
  { value: "memory", label: "Memory" },
];

// ── Hooks ─────────────────────────────────────────────────────────────────────

function usePrefersReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handler = (e: MediaQueryListEvent): void => {
      setReducedMotion(e.matches);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return reducedMotion;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function InspectorPanel(): JSX.Element {
  const inspectorOpen = useUIStore((s) => s.inspectorOpen);
  const inspectorWidth = useUIStore((s) => s.inspectorWidth);
  const inspectorActiveTab = useUIStore((s) => s.inspectorActiveTab);
  const setInspectorWidth = useUIStore((s) => s.setInspectorWidth);
  const setInspectorActiveTab = useUIStore((s) => s.setInspectorActiveTab);

  const reducedMotion = usePrefersReducedMotion();

  const panelWidth = inspectorOpen ? inspectorWidth : 0;

  return (
    <div
      className={cn(
        "flex flex-row h-full",
        "bg-surface border-l border-border",
        "overflow-hidden",
        !reducedMotion && "transition-[width] ease-out duration-[var(--duration-normal)]"
      )}
      style={{ width: panelWidth }}
    >
      {/* Resize handle — always rendered so the cursor is accessible at the edge */}
      <ResizeHandle
        onResize={setInspectorWidth}
        currentWidth={inspectorWidth}
      />

      {/* Panel content — hidden when collapsed */}
      <div
        className={cn(
          "flex flex-col flex-1 min-w-0 overflow-hidden"
        )}
        aria-hidden={!inspectorOpen}
      >
        <Tabs
          value={inspectorActiveTab}
          onValueChange={(v) => setInspectorActiveTab(v as InspectorTab)}
          className="flex flex-col h-full"
        >
          {/* Tab bar */}
          <div className="border-b border-border px-2 pt-2">
            <TabsList className="w-full">
              {TABS.map(({ value, label }) => (
                <TabsTrigger key={value} value={value} className="flex-1">
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* Tab content areas */}
          {TABS.map(({ value }) => (
            <TabsContent
              key={value}
              value={value}
              className="flex-1 overflow-y-auto mt-0 p-0"
            >
              <EmptyState message="No content yet" />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
