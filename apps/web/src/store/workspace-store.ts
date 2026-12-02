import { create } from 'zustand';

export interface Workspace {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

interface WorkspaceState {
  workspaceList: Workspace[];
  activeWorkspace: Workspace | null;
  isLoading: boolean;
  error: string | null;
  // Actions
  loadWorkspaceList: () => Promise<void>;
  loadDemoWorkspace: () => Promise<void>;
  setActiveWorkspace: (workspace: Workspace) => void;
  createWorkspace: (name: string) => Promise<Workspace>;
  updateWorkspace: (id: string, name: string) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>()((set, _get) => ({
  workspaceList: [],
  activeWorkspace: null,
  isLoading: false,
  error: null,

  loadWorkspaceList: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/workspaces');
      if (!response.ok) {
        throw new Error(`Failed to load workspaces: ${response.statusText}`);
      }
      const workspaces = (await response.json()) as Workspace[];

      const storedId = localStorage.getItem('activeWorkspaceId');
      const active = storedId
        ? (workspaces.find((w) => w.id === storedId) ?? null)
        : null;

      set({ workspaceList: workspaces, activeWorkspace: active, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      set({ error: message, isLoading: false });
    }
  },

  loadDemoWorkspace: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/workspaces/demo');
      if (!response.ok) {
        throw new Error(`Failed to load demo workspace: ${response.statusText}`);
      }
      const workspace = (await response.json()) as Workspace;
      localStorage.setItem('activeWorkspaceId', workspace.id);
      set({ activeWorkspace: workspace, isLoading: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      set({ error: message, isLoading: false });
    }
  },

  setActiveWorkspace: (workspace: Workspace) => {
    localStorage.setItem('activeWorkspaceId', workspace.id);
    set({ activeWorkspace: workspace });
  },

  createWorkspace: async (name: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!response.ok) {
        throw new Error(`Failed to create workspace: ${response.statusText}`);
      }
      const created = (await response.json()) as Workspace;
      set((state) => ({
        workspaceList: [...state.workspaceList, created],
        isLoading: false,
      }));
      return created;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  updateWorkspace: async (id: string, name: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/workspaces/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!response.ok) {
        throw new Error(`Failed to update workspace: ${response.statusText}`);
      }
      const updated = (await response.json()) as Workspace;
      set((state) => ({
        workspaceList: state.workspaceList.map((w) => (w.id === id ? updated : w)),
        activeWorkspace:
          state.activeWorkspace?.id === id ? updated : state.activeWorkspace,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  deleteWorkspace: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await fetch(`/api/workspaces/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`Failed to delete workspace: ${response.statusText}`);
      }
      set((state) => ({
        workspaceList: state.workspaceList.filter((w) => w.id !== id),
        activeWorkspace:
          state.activeWorkspace?.id === id ? null : state.activeWorkspace,
        isLoading: false,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      set({ error: message, isLoading: false });
      throw err;
    }
  },
}));

/**
 * Call once at app startup.
 * - No `activeWorkspaceId` in localStorage → load the demo workspace.
 * - Has `activeWorkspaceId` → load the full workspace list and restore selection.
 */
export async function initWorkspaceStore(): Promise<void> {
  const hasStored = localStorage.getItem('activeWorkspaceId') !== null;
  if (hasStored) {
    await useWorkspaceStore.getState().loadWorkspaceList();
  } else {
    await useWorkspaceStore.getState().loadDemoWorkspace();
  }
}
