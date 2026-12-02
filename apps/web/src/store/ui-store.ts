import { create } from 'zustand';

// ── Types ─────────────────────────────────────────────────────────────────────

export type Theme = 'light' | 'dark' | 'system';
export type InspectorTab = 'details' | 'agents' | 'runs' | 'memory';
export type View = 'graph' | 'topic' | 'list';
export type WsStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface UIState {
  theme: Theme;
  inspectorOpen: boolean;
  inspectorWidth: number;
  inspectorActiveTab: InspectorTab;
  activeView: View;
  commandPaletteOpen: boolean;
  wsStatus: WsStatus;
  lastWsMessage: string | null;
  llmAvailable: boolean;
  // Actions
  setTheme: (theme: Theme) => void;
  setInspectorOpen: (open: boolean) => void;
  setInspectorWidth: (width: number) => void;
  setInspectorActiveTab: (tab: InspectorTab) => void;
  setActiveView: (view: View) => void;
  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  setWsStatus: (status: WsStatus) => void;
  setLastWsMessage: (message: string) => void;
  setLlmAvailable: (available: boolean) => void;
}

// ── localStorage helpers ──────────────────────────────────────────────────────

const LS_KEYS = {
  theme: 'rg:theme',
  inspectorOpen: 'rg:inspector-open',
  inspectorWidth: 'rg:inspector-width',
  inspectorActiveTab: 'rg:inspector-tab',
} as const;

function readTheme(): Theme {
  const raw = localStorage.getItem(LS_KEYS.theme);
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return 'system';
}

function readInspectorOpen(): boolean {
  const raw = localStorage.getItem(LS_KEYS.inspectorOpen);
  if (raw === null) return true;
  return raw === 'true';
}

function readInspectorWidth(): number {
  const raw = localStorage.getItem(LS_KEYS.inspectorWidth);
  if (raw === null) return 360;
  const parsed = parseInt(raw, 10);
  return isNaN(parsed) ? 360 : Math.min(600, Math.max(200, parsed));
}

function readInspectorActiveTab(): InspectorTab {
  const raw = localStorage.getItem(LS_KEYS.inspectorActiveTab);
  if (raw === 'details' || raw === 'agents' || raw === 'runs' || raw === 'memory') {
    return raw;
  }
  return 'details';
}

// ── Theme application ─────────────────────────────────────────────────────────

function resolveTheme(theme: Theme): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return theme;
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', resolveTheme(theme));
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useUIStore = create<UIState>()((set) => {
  // Read persisted values once at initialization
  const initialTheme = readTheme();
  const initialInspectorOpen = readInspectorOpen();
  const initialInspectorWidth = readInspectorWidth();
  const initialInspectorActiveTab = readInspectorActiveTab();

  // Apply persisted theme immediately
  applyTheme(initialTheme);

  return {
    // Initial state
    theme: initialTheme,
    inspectorOpen: initialInspectorOpen,
    inspectorWidth: initialInspectorWidth,
    inspectorActiveTab: initialInspectorActiveTab,
    activeView: 'graph',
    commandPaletteOpen: false,
    wsStatus: 'disconnected',
    lastWsMessage: null,
    llmAvailable: false,

    // Actions
    setTheme: (theme) => {
      localStorage.setItem(LS_KEYS.theme, theme);
      applyTheme(theme);
      set({ theme });
    },

    setInspectorOpen: (open) => {
      localStorage.setItem(LS_KEYS.inspectorOpen, String(open));
      set({ inspectorOpen: open });
    },

    setInspectorWidth: (width) => {
      const clamped = Math.min(600, Math.max(200, width));
      localStorage.setItem(LS_KEYS.inspectorWidth, String(clamped));
      set({ inspectorWidth: clamped });
    },

    setInspectorActiveTab: (tab) => {
      localStorage.setItem(LS_KEYS.inspectorActiveTab, tab);
      set({ inspectorActiveTab: tab });
    },

    setActiveView: (view) => {
      set({ activeView: view });
    },

    openCommandPalette: () => {
      set({ commandPaletteOpen: true });
    },

    closeCommandPalette: () => {
      set({ commandPaletteOpen: false });
    },

    setWsStatus: (status) => {
      set({ wsStatus: status });
    },

    setLastWsMessage: (message) => {
      set({ lastWsMessage: message });
    },

    setLlmAvailable: (available) => {
      set({ llmAvailable: available });
    },
  };
});
