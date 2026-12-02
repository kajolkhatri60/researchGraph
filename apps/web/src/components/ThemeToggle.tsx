import { useEffect } from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useUIStore, type Theme } from '../store/ui-store';
import { cn } from '../lib/utils';
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from '../components/ui/tooltip';

// ── Cycle order ───────────────────────────────────────────────────────────────

const CYCLE: Theme[] = ['light', 'dark', 'system'];

function nextTheme(current: Theme): Theme {
  const idx = CYCLE.indexOf(current);
  return CYCLE[(idx + 1) % CYCLE.length];
}

// ── Icon ──────────────────────────────────────────────────────────────────────

function ThemeIcon({ theme }: { theme: Theme }) {
  const resolved =
    theme === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : theme;

  if (resolved === 'dark') {
    return <Moon size={16} strokeWidth={1.5} />;
  }
  if (theme === 'system') {
    return <Monitor size={16} strokeWidth={1.5} />;
  }
  return <Sun size={16} strokeWidth={1.5} />;
}

// ── Tooltip label ─────────────────────────────────────────────────────────────

function themeLabel(theme: Theme): string {
  if (theme === 'light') return 'Light theme';
  if (theme === 'dark') return 'Dark theme';
  return 'System theme';
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ThemeToggle() {
  const theme = useUIStore((state) => state.theme);

  // Re-trigger theme application when the system preference changes while
  // the user has selected 'system'.
  useEffect(() => {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');

    function handleChange() {
      if (useUIStore.getState().theme === 'system') {
        useUIStore.getState().setTheme('system');
      }
    }

    mql.addEventListener('change', handleChange);
    return () => {
      mql.removeEventListener('change', handleChange);
    };
  }, []);

  function handleClick() {
    useUIStore.getState().setTheme(nextTheme(theme));
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={themeLabel(theme)}
            onClick={handleClick}
            className={cn(
              'h-10 w-10 rounded-control',
              'flex items-center justify-center',
              'text-text-muted hover:text-text',
              'hover:bg-surface',
              'transition-colors duration-[var(--duration-fast)] ease-out',
            )}
          >
            <ThemeIcon theme={theme} />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">{themeLabel(theme)}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
