"use client";

import { Check, ChevronDown } from "lucide-react";
import {
  Button,
  ListBox,
  ListBoxItem,
  Popover,
  Select,
  SelectValue,
} from "react-aria-components";
import { cn } from "@/lib/utils";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectInputProps {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  className?: string;
  size?: "sm" | "md";
}

const sizeClasses = {
  sm: "h-10 px-3 py-2 text-xs",
  md: "h-11 px-3.5 py-2.5 text-sm",
};

const CLEAR_VALUE = "__clear__";

export function SelectInput({
  value,
  onValueChange,
  options,
  placeholder = "Seleccionar",
  label,
  className,
  size = "md",
}: SelectInputProps) {
  const items = [
    { value: CLEAR_VALUE, label: placeholder, isPlaceholder: true },
    ...options
      .filter((opt) => opt.value !== "")
      .map((opt) => ({ ...opt, isPlaceholder: false })),
  ];

  return (
    <Select
      aria-label={label ?? placeholder}
      selectedKey={value || CLEAR_VALUE}
      onSelectionChange={(key) => {
        const next = String(key);
        onValueChange(next === CLEAR_VALUE ? "" : next);
      }}
      className="w-full"
    >
      <Button
        className={cn(
          "flex w-full items-center justify-between bg-grouped-bg-light border border-outline-variant/20 rounded-xl text-on-surface font-semibold shadow-none outline-none data-focus-visible:ring-2 data-focus-visible:ring-primary/20 transition-transform duration-200 ease-spring active:scale-[0.98] cursor-pointer",
          sizeClasses[size],
          className
        )}
      >
        <SelectValue className="truncate" />
        <ChevronDown className="h-4 w-4 opacity-50 shrink-0 ml-2" />
      </Button>
      <Popover className="w-(--trigger-width) rounded-xl border border-outline-variant/20 bg-surface shadow-lg z-[110] p-1 outline-none">
        <ListBox items={items} className="outline-none max-h-60 overflow-y-auto">
          {(item) => (
            <ListBoxItem
              id={item.value}
              textValue={item.label}
              className={cn(
                "relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-8 pr-2 text-sm font-semibold outline-none",
                item.isPlaceholder ? "text-on-surface-variant/60" : "text-on-surface",
                "data-focused:bg-primary/10 data-focused:text-primary",
                "data-selected:bg-primary/10 data-selected:text-primary"
              )}
            >
              {({ isSelected }) => (
                <>
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                    {isSelected && <Check className="h-4 w-4" />}
                  </span>
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </Select>
  );
}
