import * as React from "react";
import { cn } from "@/lib/utils";

// ── Variant and size maps ────────────────────────────────────────────────────

const variantClasses: Record<string, string> = {
  default:
    "bg-accent text-white hover:opacity-90 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
  secondary:
    "bg-surface-2 text-text border border-border hover:bg-surface hover:border-border focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
  ghost:
    "bg-transparent text-text hover:bg-surface-2 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2",
  destructive:
    "bg-status-danger text-white hover:opacity-90 focus-visible:ring-2 focus-visible:ring-status-danger focus-visible:ring-offset-2",
};

const sizeClasses: Record<string, string> = {
  sm: "h-7 px-3 text-[13px]",
  default: "h-8 px-4 text-[14px]",
  lg: "h-10 px-5 text-[16px]",
};

// ── Types ────────────────────────────────────────────────────────────────────

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variantClasses;
  size?: keyof typeof sizeClasses;
  asChild?: boolean;
}

// ── Component ────────────────────────────────────────────────────────────────

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "default",
      size = "default",
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          // Base
          "inline-flex items-center justify-center gap-2 font-medium rounded-control",
          "transition-colors duration-[var(--duration-fast)] ease-out",
          "focus-visible:outline-none",
          "disabled:pointer-events-none disabled:opacity-50",
          "select-none whitespace-nowrap",
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = "Button";

export { Button };
