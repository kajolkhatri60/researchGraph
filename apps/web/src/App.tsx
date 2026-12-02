import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { initWorkspaceStore, useWorkspaceStore } from './store/workspace-store';
import { Skeleton } from './components/ui/skeleton';
import { Button } from './components/ui/button';

function LoadingScreen(): JSX.Element {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4">
        <Skeleton className="h-6 w-48 rounded" />
        <Skeleton className="h-4 w-32 rounded" />
        <p className="text-sm text-text-muted">Loading workspace...</p>
      </div>
    </div>
  );
}

function ErrorScreen({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}): JSX.Element {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-base font-medium text-text">Failed to load workspace</p>
        <p className="max-w-sm text-sm text-text-muted">{error}</p>
        <Button variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      </div>
    </div>
  );
}

export default function App(): JSX.Element {
  const error = useWorkspaceStore((state) => state.error);
  const isLoading = useWorkspaceStore((state) => state.isLoading);

  useEffect(() => {
    // On mount: load demo workspace on first visit, or restore from localStorage
    void initWorkspaceStore();
  }, []);

  if (isLoading && !error) {
    return <LoadingScreen />;
  }

  if (error) {
    return <ErrorScreen error={error} onRetry={() => void initWorkspaceStore()} />;
  }

  return <AppShell />;
}
