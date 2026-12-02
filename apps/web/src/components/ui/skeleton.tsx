import * as React from "react";
import { cn } from "@/lib/utils";

// ── Types ────────────────────────────────────────────────────────────────────

export type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

// ── Component ────────────────────────────────────────────────────────────────
// The CSS animation is defined below. The prefers-reduced-motion override in
// tokens.css sets --duration-fast and --duration-normal to 0.01ms, but the
// pulse animation uses a separate keyframe. We therefore also apply
// motion-safe:animate-pulse so the animation only runs when the user has not
// opted out of motion.

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "rounded-control bg-surface-2",
        // Animate only when the user has not opted out
        "motion-safe:animate-pulse",
        className,
      )}
      {...props}
    />
  ),
);

Skeleton.displayName = "Skeleton";

export { Skeleton };
