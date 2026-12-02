import { cn } from "../lib/utils";

interface EmptyStateProps {
  message: string;
  description?: string;
  className?: string;
}

export function EmptyState({ message, description, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center h-full gap-1", className)}>
      <p className="text-sm text-text-muted">{message}</p>
      {description && (
        <p className="text-xs text-text-muted opacity-70">{description}</p>
      )}
    </div>
  );
}
