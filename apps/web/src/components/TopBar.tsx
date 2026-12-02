import { Search } from 'lucide-react';
import { WorkspaceSelector } from '../features/workspaces/WorkspaceSelector';
import { useUIStore } from '../store/ui-store';
import { cn } from '../lib/utils';
import { ViewSwitcher } from './ViewSwitcher';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';

export function TopBar(): JSX.Element {
  return (
    <header
      className={cn(
        'h-12 w-full flex items-center px-4',
        'bg-surface border-b border-border',
        'shrink-0',
      )}
    >
      {/* Left — workspace selector */}
      <div className="flex items-center">
        <WorkspaceSelector />
      </div>

      {/* Center — view switcher */}
      <div className="flex-1 flex justify-center">
        <ViewSwitcher />
      </div>

      {/* Right — search trigger */}
      <div className="flex items-center">
        <TooltipProvider delayDuration={400}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label="Open search"
                onClick={() => useUIStore.getState().openCommandPalette()}
                className={cn(
                  'flex items-center gap-1.5 rounded-control px-2 py-1',
                  'text-[13px] font-medium text-text-muted',
                  'hover:text-text hover:bg-surface-2',
                  'transition-colors duration-[var(--duration-fast)] ease-out',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                )}
              >
                <Search size={16} strokeWidth={1.5} />
                <span className="hidden sm:inline">Search</span>
                <kbd
                  className={cn(
                    'hidden sm:inline-flex items-center',
                    'ml-0.5 font-mono text-[11px] text-text-muted',
                  )}
                >
                  ⌘K
                </kbd>
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Search (⌘K)</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </header>
  );
}
