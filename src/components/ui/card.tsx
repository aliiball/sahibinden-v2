import * as React from "react";

import { cn } from "@/lib/utils";
import { Squircle } from "@/components/ui/squircle";

/**
 * Card — primary content container.
 *
 * Concentricity (FAZ 4 migration):
 *   outer radius = --radius-container (16px)
 *   internal padding = p-5 (20px) on Header / Content
 *   → radiusInner(16, 20) = 0  (children should have sharp or chip-tier corners)
 *
 * For nested rounded children, prefer either:
 *   - chip-tier (`r-chip`) for badges, dots, pills
 *   - sharp corners (no rounding) for inner boxes
 *   - radiusInner(16, padding) computation for explicit concentric children
 *
 * Migrated from `rounded-lg-xl` (legacy --lg-r-xl = 18px) to
 * `--radius-container` (= 16px). Visual delta: -2px corner.
 *
 * Squircle primitive provides forward-compat `corner-shape: squircle`
 * declaration; today browsers gracefully fall back to a circular arc.
 */
const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <Squircle
    ref={ref as React.Ref<HTMLElement>}
    radius="container"
    className={cn("lg-card text-card-foreground", className)}
    {...props}
  />
));
Card.displayName = "Card";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-5", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "text-base font-semibold leading-tight tracking-tight",
      className,
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-xs text-muted-foreground", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

export { Card, CardHeader, CardTitle, CardDescription, CardContent };
