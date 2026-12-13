import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "control-height surface-tint border rounded-xl px-4 py-3 text-base font-normal text-on-surface placeholder:text-on-surface-variant/60 outline-none focus:ring-4 transition-all",
          error
            ? "border-error focus:border-error focus:ring-error/15"
            : "border-outline-variant/25 focus:border-primary focus:ring-primary/10",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  containerClassName?: string;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, containerClassName, ...props }, ref) => {
    return (
      <div className={cn("relative", containerClassName)}>
        <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={ref}
          className={cn(
            "w-full control-height pl-10 pr-4 py-3 rounded-2xl bg-surface text-base text-on-surface placeholder:text-on-surface-variant/60 shadow-card focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";
