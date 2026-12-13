import * as React from "react";
import { cn } from "@/lib/utils";

export interface SummaryCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  action?: React.ReactNode;
  valueClassName?: string;
  className?: string;
}

/**
 * Standard numeric summary card for detail and sub-resource screens.
 */
export function SummaryCard({
  label,
  value,
  hint,
  action,
  valueClassName,
  className,
}: SummaryCardProps) {
  return (
    <div
      className={cn(
        "surface-section p-4 md:p-5 flex items-center justify-between gap-4",
        className
      )}
    >
      <div className="flex flex-col min-w-0">
        <span className="text-xs font-medium text-on-surface-variant/70">
          {label}
        </span>
        <span
          className={cn(
            "text-display leading-none font-bold text-on-surface tracking-tight mt-1 tabular-nums",
            valueClassName
          )}
        >
          {value}
        </span>
        {hint && (
          <span className="text-xs font-medium text-on-surface-variant/60 mt-2">
            {hint}
          </span>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
