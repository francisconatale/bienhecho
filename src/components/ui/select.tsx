import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  containerClassName?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, containerClassName, error, children, ...props }, ref) => {
    return (
      <div className={cn("relative w-full", containerClassName)}>
        <select
          ref={ref}
          className={cn(
            "w-full min-h-[48px] bg-on-surface/5 border rounded-xl pl-4 pr-10 py-3 text-base font-normal text-on-surface outline-none focus:ring-4 transition-all appearance-none cursor-pointer",
            error
              ? "border-error focus:border-error focus:ring-error/15"
              : "border-outline-variant/25 focus:border-primary focus:ring-primary/10",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="w-4 h-4 text-on-surface-variant pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
      </div>
    );
  }
);

Select.displayName = "Select";
