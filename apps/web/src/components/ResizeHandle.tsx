import { useRef } from "react";
import { cn } from "../lib/utils";

interface ResizeHandleProps {
  onResize: (newWidth: number) => void;
  currentWidth: number;
}

export function ResizeHandle({
  onResize,
  currentWidth,
}: ResizeHandleProps): JSX.Element {
  const dragStateRef = useRef<{
    startX: number;
    startWidth: number;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      startX: e.clientX,
      startWidth: currentWidth,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (!dragStateRef.current) return;

    const { startX, startWidth } = dragStateRef.current;
    const deltaX = startX - e.clientX;
    const newWidth = Math.max(200, Math.min(600, startWidth + deltaX));
    onResize(newWidth);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>): void => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    dragStateRef.current = null;
  };

  const handlePointerCancel = (
    e: React.PointerEvent<HTMLDivElement>
  ): void => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    dragStateRef.current = null;
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize inspector"
      className={cn(
        "w-1 h-full cursor-col-resize transition-colors duration-[var(--duration-fast)]",
        "hover:bg-border"
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
    />
  );
}
