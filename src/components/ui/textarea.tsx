import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full min-h-[96px] bg-on-surface/5 border rounded-xl px-4 py-3 text-base font-normal text-on-surface placeholder:text-on-surface-variant/60 outline-none focus:ring-4 transition-all resize-none",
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

Textarea.displayName = "Textarea";
