import { useEffect } from 'react';
import { LeftRail } from './LeftRail';
import { TopBar } from './TopBar';
import { InspectorPanel } from '../features/inspector/InspectorPanel';
import { CommandPalette } from '../features/search/CommandPalette';
import { EmptyState } from './EmptyState';
import { useUIStore } from '../store/ui-store';
import { useWorkspaceStore } from '../store/workspace-store';
import { wsClient } from '../lib/ws-client';

// ── Inline LLM status banner ──────────────────────────────────────────────────

function LlmStatusBanner(): JSX.Element {
  return (
    <div className="bg-status-warning/10 border-b border-status-warning/30 px-4 py-1.5 text-xs text-text-muted">
      No LLM provider available. Add API keys to .env to enable AI features.
    </div>
  );
}

// ── WebSocket status indicator ────────────────────────────────────────────────

function WsStatusIndicator(): JSX.Element {
  const wsStatus = useUIStore((state) => state.wsStatus);

  let dotColor = 'bg-text-muted opacity-30';
  let label = 'Disconnected';

  if (wsStatus === 'connected') {
    dotColor = 'bg-status-success';
    label = 'Connected';
  } else if (wsStatus === 'connecting') {
    dotColor = 'bg-text-muted';
    label = 'Connecting';
  } else if (wsStatus === 'error') {
    dotColor = 'bg-status-danger';
    label = 'Connection error';
  }

  return (
    <div className="absolute bottom-2 right-2 flex items-center gap-1.5 text-xs text-text-muted">
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span>{label}</span>
    </div>
  );
}

// ── Main AppShell component ───────────────────────────────────────────────────

export function AppShell(): JSX.Element {
  const llmAvailable = useUIStore((state) => state.llmAvailable);
  const setLlmAvailable = useUIStore((state) => state.setLlmAvailable);
  const commandPaletteOpen = useUIStore((state) => state.commandPaletteOpen);
  const openCommandPalette = useUIStore((state) => state.openCommandPalette);
  const activeWorkspace = useWorkspaceStore((state) => state.activeWorkspace);

  // ── LLM status check on mount ───────────────────────────────────────────────

  useEffect(() => {
    fetch('/api/llm/status')
      .then((r) => r.json())
      .then((data: { providers: Array<{ reachable: boolean }> }) => {
        const anyReachable = data.providers.some((p) => p.reachable);
        setLlmAvailable(anyReachable);
      })
      .catch(() => setLlmAvailable(false));
  }, [setLlmAvailable]);

  // ── WebSocket wiring ────────────────────────────────────────────────────────

  useEffect(() => {
    if (activeWorkspace) {
      wsClient.connect(activeWorkspace.id);
    } else {
      wsClient.disconnect();
    }
    return () => wsClient.disconnect();
  }, [activeWorkspace?.id]);

  // ── Global Cmd/Ctrl+K listener ─────────────────────────────────────────────

  useEffect(() => {
    const handler = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (!commandPaletteOpen) openCommandPalette();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [commandPaletteOpen, openCommandPalette]);

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <LeftRail />
      <div className="flex flex-col flex-1 min-w-0">
        {/* LLM status banner — only when no provider available */}
        {!llmAvailable && <LlmStatusBanner />}
        <TopBar />
        <div className="flex flex-1 min-h-0">
          {/* Center content area */}
          <main className="relative flex-1 min-w-0 bg-bg">
            <EmptyState message="Select a view to get started" />
            <WsStatusIndicator />
          </main>
          {/* Inspector */}
          <InspectorPanel />
        </div>
      </div>
      {/* Command palette — always rendered, shows/hides based on store */}
      <CommandPalette />
    </div>
  );
}
