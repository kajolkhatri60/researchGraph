import { useUIStore } from '../store/ui-store';
import type { View } from '../store/ui-store';
import { cn } from '../lib/utils';

const VIEWS: { value: View; label: string }[] = [
  { value: 'graph', label: 'Graph' },
  { value: 'topic', label: 'Topic' },
  { value: 'list',  label: 'List'  },
];

export function ViewSwitcher(): JSX.Element {
  const activeView = useUIStore((state) => state.activeView);

  return (
    <div
      role="group"
      aria-label="View"
      className="bg-surface-2 rounded-control p-0.5 flex gap-0.5"
    >
      {VIEWS.map(({ value, label }) => {
        const isActive = activeView === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            onClick={() => useUIStore.getState().setActiveView(value)}
            className={cn(
              'h-7 px-3 text-sm font-medium rounded-control transition-colors duration-[var(--duration-fast)] ease-out',
              isActive
                ? 'bg-surface text-accent ring-1 ring-border'
                : 'text-text-muted hover:text-text hover:bg-surface',
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
