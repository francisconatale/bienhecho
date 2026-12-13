"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  Input as AriaInput,
  ListBox,
  ListBoxItem,
  Popover,
} from "react-aria-components";
import { cn } from "@/lib/utils";

export interface ComboBoxOption {
  id: string;
  label: string;
}

export interface SearchableSelectProps {
  id?: string;
  items: ComboBoxOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  "aria-label"?: string;
}

export function SearchableSelect({
  id,
  items,
  value,
  onChange,
  placeholder = "Buscar...",
  disabled = false,
  error = false,
  "aria-label": ariaLabel,
}: SearchableSelectProps) {
  return (
    <AriaComboBox
      defaultItems={items}
      selectedKey={value || null}
      onSelectionChange={(key) => onChange(key ? String(key) : "")}
      menuTrigger="focus"
      isDisabled={disabled}
      aria-label={ariaLabel}
      className="w-full"
    >
      <div className="relative w-full">
        <AriaInput
          id={id}
          placeholder={placeholder}
          className={cn(
            "w-full control-height surface-tint border rounded-xl pl-4 pr-10 py-3 text-base font-normal text-on-surface placeholder:text-on-surface-variant/40 outline-none focus:ring-4 transition-all",
            error
              ? "border-error focus:border-error focus:ring-error/15"
              : "border-outline-variant/25 focus:border-primary focus:ring-primary/10"
          )}
        />
        <AriaButton className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 text-on-surface-variant md:hover:text-on-surface cursor-pointer outline-none rounded-lg">
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        </AriaButton>
      </div>

      <Popover
        placement="bottom start"
        offset={4}
        className="w-[var(--trigger-width)] max-h-60 overflow-y-auto rounded-xl bg-surface border border-outline/60 shadow-lg p-1.5 z-[120] outline-none"
      >
        <ListBox className="outline-none flex flex-col gap-0.5">
          {(item: ComboBoxOption) => (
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
    </AriaComboBox>
  );
}
