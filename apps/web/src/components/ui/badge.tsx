import * as React from "react";
import { cn } from "@/lib/utils";

// ── Variant map ──────────────────────────────────────────────────────────────

const variantClasses: Record<string, string> = {
  default: "bg-accent text-white",
  secondary: "bg-surface-2 text-text border border-border",
  success: "bg-status-success/15 text-status-success border border-status-success/25",
  warning: "bg-status-warning/15 text-status-warning border border-status-warning/25",
  danger: "bg-status-danger/15 text-status-danger border border-status-danger/25",
};

// ── Types ────────────────────────────────────────────────────────────────────

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: keyof typeof variantClasses;
}

// ── Component ────────────────────────────────────────────────────────────────

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center gap-1",
        "px-2 py-0.5",
        "rounded-control",
        "text-[12px] font-medium leading-tight",
        "whitespace-nowrap select-none",
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  ),
);

Badge.displayName = "Badge";

export { Badge };
