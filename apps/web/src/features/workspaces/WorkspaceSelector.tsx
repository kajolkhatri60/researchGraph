import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspace-store';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { WorkspaceCreateDialog } from './WorkspaceCreateDialog';
import { cn } from '../../lib/utils';

export function WorkspaceSelector(): JSX.Element {
  const workspaceList = useWorkspaceStore((s) => s.workspaceList);
  const activeWorkspace = useWorkspaceStore((s) => s.activeWorkspace);
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);

  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className={cn(
              'flex items-center gap-1.5 rounded-control px-2 py-1',
              'text-[13px] font-medium text-text',
              'bg-surface border border-border',
              'hover:bg-surface-2',
              'transition-colors duration-[var(--duration-fast)] ease-out',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
            )}
            aria-label="Select workspace"
          >
            <span className="max-w-[160px] truncate">
              {activeWorkspace ? activeWorkspace.name : 'Select workspace'}
            </span>
            <ChevronDown size={16} strokeWidth={1.5} className="shrink-0 text-text-muted" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="min-w-[200px]">
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>

          {workspaceList.map((workspace) => (
            <DropdownMenuItem
              key={workspace.id}
              onSelect={() => setActiveWorkspace(workspace)}
              className="flex items-center justify-between gap-2"
            >
              <span className="truncate">{workspace.name}</span>
              {activeWorkspace?.id === workspace.id && (
                <Check size={16} strokeWidth={1.5} className="shrink-0 text-accent" />
              )}
            </DropdownMenuItem>
          ))}

          {workspaceList.length === 0 && (
            <DropdownMenuItem disabled>
              <span className="text-text-muted">No workspaces</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem onSelect={() => setCreateDialogOpen(true)}>
            New workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <WorkspaceCreateDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </>
  );
}
