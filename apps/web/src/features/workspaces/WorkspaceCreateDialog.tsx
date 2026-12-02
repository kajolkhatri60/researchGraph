import { useState, useRef, useEffect } from 'react';
import { useWorkspaceStore } from '../../store/workspace-store';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';
import { cn } from '../../lib/utils';

interface WorkspaceCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WorkspaceCreateDialog({
  open,
  onOpenChange,
}: WorkspaceCreateDialogProps): JSX.Element {
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input when the dialog opens
  useEffect(() => {
    if (open) {
      // Let the dialog finish its open animation before focusing
      const id = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(id);
    }
  }, [open]);

  const trimmed = name.trim();
  const canSubmit = trimmed.length > 0 && !isCreating;

  async function handleCreate(): Promise<void> {
    if (!canSubmit) return;
    setIsCreating(true);
    try {
      await useWorkspaceStore.getState().createWorkspace(trimmed);
      onOpenChange(false);
      setName('');
    } finally {
      setIsCreating(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>): void {
    if (e.key === 'Enter') {
      void handleCreate();
    }
  }

  function handleCancel(): void {
    onOpenChange(false);
    setName('');
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Create workspace</DialogTitle>
        </DialogHeader>

        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Workspace name"
          disabled={isCreating}
          className={cn(
            'w-full rounded-control border border-border bg-surface-2',
            'px-3 py-2 text-[13px] text-text placeholder:text-text-muted',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'transition-colors duration-[var(--duration-fast)] ease-out',
          )}
          aria-label="Workspace name"
        />

        <DialogFooter>
          <button
            type="button"
            onClick={handleCancel}
            disabled={isCreating}
            className={cn(
              'rounded-control border border-border bg-surface',
              'px-3 py-1.5 text-[13px] font-medium text-text',
              'hover:bg-surface-2',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors duration-[var(--duration-fast)] ease-out',
            )}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void handleCreate()}
            disabled={!canSubmit}
            className={cn(
              'rounded-control bg-accent px-3 py-1.5',
              'text-[13px] font-medium text-white',
              'hover:opacity-90',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-opacity duration-[var(--duration-fast)] ease-out',
            )}
          >
            {isCreating ? 'Creating…' : 'Create'}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
