import * as React from "react"

import { cn } from "@/lib/utils"

function Card({
  className,
  ...props
}) {
  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-6 rounded-2xl border border-border bg-card py-6 text-card-foreground shadow-[var(--shadow-elevated)]",
        className
      )}
      {...props} />
  );
}

/**
 * @param {{ align?: "start" | "center"; className?: string } & import("react").HTMLAttributes<HTMLDivElement>} props
 */
function CardHeader({ className, align = "start", ...props }) {
  return (
    <div
      data-slot="card-header"
      data-align={align}
      className={cn(
        align === "start" &&
          "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        align === "center" &&
          "flex flex-col items-center gap-2 px-6 text-center [.border-b]:pb-6",
        className,
      )}
      {...props} />
  );
}

/**
 * @param {{ variant?: "default" | "hero" } & import("react").HTMLAttributes<HTMLDivElement>} props
 */
function CardTitle({ className, variant = "default", ...props }) {
  return (
    <div
      data-slot="card-title"
      data-variant={variant}
      className={cn(
        variant === "default" && "text-lg font-semibold leading-none tracking-tight text-foreground",
        variant === "hero" &&
          "font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl",
        className,
      )}
      {...props} />
  );
}

function CardDescription({ className, ...props }) {
  return (
    <div
      data-slot="card-description"
      className={cn("max-w-md text-sm leading-relaxed text-muted-foreground", className)}
      {...props} />
  );
}

function CardAction({
  className,
  ...props
}) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props} />
  );
}

function CardContent({
  className,
  ...props
}) {
  return (<div data-slot="card-content" className={cn("px-6", className)} {...props} />);
}

function CardFooter({
  className,
  ...props
}) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props} />
  );
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
