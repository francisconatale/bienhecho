"use client";

import * as React from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { parseDate, type CalendarDate } from "@internationalized/date";
import {
  Button as AriaButton,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DatePicker as AriaDatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  I18nProvider,
  Popover,
} from "react-aria-components";
import { cn } from "@/lib/utils";

export interface DatePickerFieldProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: boolean;
  "aria-label"?: string;
}

function toCalendarDate(value: string): CalendarDate | null {
  if (!value) return null;
  try {
    return parseDate(value.slice(0, 10));
  } catch {
    return null;
  }
}

export function DatePickerField({
  id,
  value,
  onChange,
  disabled = false,
  error = false,
  "aria-label": ariaLabel,
}: DatePickerFieldProps) {
  const parsedValue = toCalendarDate(value);

  return (
    <I18nProvider locale="es-AR">
      <AriaDatePicker
        id={id}
        value={parsedValue}
        onChange={(date) => onChange(date ? date.toString() : "")}
        isDisabled={disabled}
        aria-label={ariaLabel}
        className="w-full"
      >
        <Group
          className={cn(
            "w-full control-height surface-tint border rounded-xl pl-4 pr-2 py-2 text-base font-normal text-on-surface outline-none focus-within:ring-4 transition-all flex items-center justify-between gap-2",
            error
              ? "border-error focus-within:border-error focus-within:ring-error/15"
              : "border-outline-variant/25 focus-within:border-primary focus-within:ring-primary/10",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          <DateInput className="flex items-center flex-1 min-w-0">
            {(segment) => (
              <DateSegment
                segment={segment}
                className="px-0.5 rounded tabular-nums outline-none focus:bg-primary focus:text-on-primary data-[placeholder]:text-on-surface-variant/40"
              />
            )}
          </DateInput>
          <AriaButton
            aria-label="Abrir calendario"
            className="p-2 rounded-lg text-on-surface-variant md:hover:text-on-surface md:hover:bg-on-surface/5 cursor-pointer outline-none shrink-0"
          >
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
          </AriaButton>
        </Group>

        <Popover
          placement="bottom start"
          offset={4}
          className="rounded-2xl bg-surface border border-outline/60 shadow-lg p-3 z-[120] outline-none"
        >
          <Dialog className="outline-none">
            <Calendar className="w-64">
              <header className="flex items-center justify-between pb-2 mb-2 border-b border-outline-variant/15">
                <AriaButton
                  slot="previous"
                  className="p-1.5 rounded-lg text-on-surface-variant md:hover:text-on-surface md:hover:bg-on-surface/5 cursor-pointer outline-none"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </AriaButton>
                <Heading className="text-sm font-bold text-on-surface capitalize" />
                <AriaButton
                  slot="next"
                  className="p-1.5 rounded-lg text-on-surface-variant md:hover:text-on-surface md:hover:bg-on-surface/5 cursor-pointer outline-none"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </AriaButton>
              </header>
              <CalendarGrid className="w-full border-collapse">
                <CalendarGridHeader>
                  {(day) => (
                    <CalendarHeaderCell className="text-label font-semibold text-on-surface-variant/60 pb-1 text-center uppercase">
                      {day}
                    </CalendarHeaderCell>
                  )}
                </CalendarGridHeader>
                <CalendarGridBody>
                  {(date) => (
                    <CalendarCell
                      date={date}
                      className="w-8 h-8 mx-auto rounded-lg text-xs font-medium text-on-surface flex items-center justify-center cursor-pointer outline-none md:hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary data-[selected]:bg-primary data-[selected]:text-on-primary data-[selected]:font-bold data-[outside-month]:text-on-surface-variant/30 data-[disabled]:opacity-30"
                    />
                  )}
                </CalendarGridBody>
              </CalendarGrid>
            </Calendar>
          </Dialog>
        </Popover>
      </AriaDatePicker>
    </I18nProvider>
  );
}
