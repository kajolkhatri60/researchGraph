import {
  Network,
  LayoutGrid,
  List,
  PanelRight,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { Dialog, DialogContent } from '../../components/ui/dialog';
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '../../components/ui/command';
import { useUIStore, type Theme } from '../../store/ui-store';

// ── Theme cycling ─────────────────────────────────────────────────────────────

const CYCLE: Theme[] = ['light', 'dark', 'system'];

function nextTheme(current: Theme): Theme {
  const idx = CYCLE.indexOf(current);
  return CYCLE[(idx + 1) % CYCLE.length];
}

// ── Theme icon selector ───────────────────────────────────────────────────────

function ThemeIcon({ theme }: { theme: Theme }): JSX.Element {
  if (theme === 'dark') {
    return <Moon size={16} strokeWidth={1.5} />;
  }
  if (theme === 'system') {
    return <Monitor size={16} strokeWidth={1.5} />;
  }
  return <Sun size={16} strokeWidth={1.5} />;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function CommandPalette(): JSX.Element | null {
  const commandPaletteOpen = useUIStore((state) => state.commandPaletteOpen);
  const closeCommandPalette = useUIStore((state) => state.closeCommandPalette);
  const setActiveView = useUIStore((state) => state.setActiveView);
  const setInspectorOpen = useUIStore((state) => state.setInspectorOpen);
  const inspectorOpen = useUIStore((state) => state.inspectorOpen);
  const setTheme = useUIStore((state) => state.setTheme);
  const theme = useUIStore((state) => state.theme);

  // Singleton behavior: return null when closed
  if (!commandPaletteOpen) {
    return null;
  }

  return (
    <Dialog
      open={commandPaletteOpen}
      onOpenChange={(open) => !open && closeCommandPalette()}
    >
      <DialogContent className="p-0 max-w-lg shadow-lg">
        <Command>
          <CommandInput placeholder="Search commands..." />
          <CommandList>
            <CommandEmpty>No results</CommandEmpty>
            <CommandGroup heading="Navigation">
              {/* Switch to Graph view */}
              <CommandItem
                onSelect={() => {
                  setActiveView('graph');
                  closeCommandPalette();
                }}
              >
                <Network size={16} strokeWidth={1.5} />
                <span>Switch to Graph view</span>
              </CommandItem>

              {/* Switch to Topic view */}
              <CommandItem
                onSelect={() => {
                  setActiveView('topic');
                  closeCommandPalette();
                }}
              >
                <LayoutGrid size={16} strokeWidth={1.5} />
                <span>Switch to Topic view</span>
              </CommandItem>

              {/* Switch to List view */}
              <CommandItem
                onSelect={() => {
                  setActiveView('list');
                  closeCommandPalette();
                }}
              >
                <List size={16} strokeWidth={1.5} />
                <span>Switch to List view</span>
              </CommandItem>

              {/* Toggle inspector */}
              <CommandItem
                onSelect={() => {
                  setInspectorOpen(!inspectorOpen);
                  closeCommandPalette();
                }}
              >
                <PanelRight size={16} strokeWidth={1.5} />
                <span>Toggle inspector</span>
              </CommandItem>

              {/* Toggle theme */}
              <CommandItem
                onSelect={() => {
                  setTheme(nextTheme(theme));
                  closeCommandPalette();
                }}
              >
                <ThemeIcon theme={theme} />
                <span>Toggle theme</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
