import * as React from "react";
import { Search, X } from "lucide-react";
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
  onClear?: () => void;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ className, containerClassName, onClear, value, ...props }, ref) => {
    const hasValue = typeof value === "string" ? value.length > 0 : Boolean(value);

    return (
      <div className={cn("relative", containerClassName)}>
        <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={ref}
          value={value}
          className={cn(
            "w-full control-height pl-10 py-3 rounded-2xl bg-surface text-base text-on-surface placeholder:text-on-surface-variant/60 shadow-card md:border md:border-outline-variant/25 md:shadow-control focus:outline-none focus:ring-4 focus:ring-primary/10 md:focus:border-primary transition-all",
            onClear && hasValue ? "pr-11" : "pr-4",
            className
          )}
          {...props}
        />
        {onClear && hasValue && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Limpiar búsqueda"
            className="hit-padding absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-on-surface-variant/70 hover:text-on-surface hover:bg-surface-variant/50 transition-colors focus-ring cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }
);

SearchInput.displayName = "SearchInput";
