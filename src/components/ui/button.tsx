import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const variantClasses = {
  primary: "bg-primary text-white hover:bg-primary/90 shadow-md",
  secondary: "bg-on-surface/5 text-on-surface hover:bg-on-surface/10",
  ghost: "bg-transparent text-on-surface-variant hover:bg-on-surface/5",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-md",
} as const;

const sizeClasses = {
  sm: "px-3 py-2 text-xs rounded-lg",
  md: "px-4 py-2.5 text-xs rounded-xl",
  lg: "px-5 py-3.5 text-sm rounded-xl",
} as const;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variantClasses;
  size?: keyof typeof sizeClasses;
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
