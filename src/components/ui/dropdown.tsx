"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Button as AriaButton,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
} from "react-aria-components";
import { cn } from "@/lib/utils";

export interface DropdownOption {
  id: string;
  label: string;
}

export interface DropdownSelectProps {
  id?: string;
  items: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  "aria-label"?: string;
}

export function DropdownSelect({
  id,
  items,
  value,
  onChange,
  placeholder = "Seleccionar...",
  disabled = false,
  error = false,
  "aria-label": ariaLabel,
}: DropdownSelectProps) {
  return (
    <AriaSelect
      id={id}
      selectedKey={value || null}
      onSelectionChange={(key) => onChange(key ? String(key) : "")}
      isDisabled={disabled}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className="w-full"
    >
      <AriaButton
        className={cn(
          "w-full control-height surface-tint border rounded-xl pl-4 pr-3 py-3 text-base font-normal text-on-surface outline-none focus:ring-4 transition-all flex items-center justify-between gap-2 cursor-pointer text-left",
          error
            ? "border-error focus:border-error focus:ring-error/15"
            : "border-outline-variant/25 focus:border-primary focus:ring-primary/10",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <SelectValue className="truncate data-[placeholder]:text-on-surface-variant/40" />
        <ChevronDown className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
      </AriaButton>

      <Popover
        placement="bottom start"
        offset={4}
        className="w-[var(--trigger-width)] max-h-60 overflow-y-auto rounded-xl bg-surface border border-outline/60 shadow-lg p-1.5 z-[120] outline-none"
      >
        <ListBox items={items} className="outline-none flex flex-col gap-0.5">
          {(item) => (
            <ListBoxItem
              id={item.id}
              textValue={item.label}
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-on-surface md:hover:bg-surface-container-high data-[focus-visible]:bg-surface-container-high data-[selected]:bg-primary/10 data-[selected]:text-primary data-[selected]:font-semibold outline-none cursor-pointer"
            >
              {({ isSelected }) => (
                <>
                  <span className="truncate">{item.label}</span>
                  {isSelected && <Check className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />}
                </>
              )}
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
