import * as React from "react";
import { cn } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

// ── Component ────────────────────────────────────────────────────────────────

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          // Layout
          "flex h-8 w-full px-3 py-1",
          // Shape
          "rounded-control border border-border",
          // Colors
          "bg-surface text-text text-[14px]",
          "placeholder:text-text-muted",
          // Focus ring — cobalt accent
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1",
          // Transition
          "transition-colors duration-[var(--duration-fast)] ease-out",
          // Disabled
          "disabled:pointer-events-none disabled:opacity-50",
          // File input reset
          "file:border-0 file:bg-transparent file:text-[14px] file:font-medium file:text-text",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";

export { Input };
