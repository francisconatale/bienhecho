"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  Heading,
  I18nProvider,
} from "react-aria-components";
import {
  CalendarDate,
  type DateValue,
  getLocalTimeZone,
} from "@internationalized/date";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date) => void;
  className?: string;
}

function toCalendarDate(date: Date): CalendarDate {
  return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

export function DatePicker({ value, onChange, className }: DatePickerProps) {
  const [internalValue, setInternalValue] = useState<CalendarDate | undefined>(
    value ? toCalendarDate(value) : undefined
  );

  const selectedValue = useMemo(
    () => (value ? toCalendarDate(value) : internalValue),
    [value, internalValue]
  );

  const handleChange = useCallback(
    (val: DateValue) => {
      const next = new CalendarDate(val.year, val.month, val.day);
      setInternalValue(next);
      onChange?.(next.toDate(getLocalTimeZone()));
    },
    [onChange]
  );

  return (
    <I18nProvider locale="es-AR">
      <Calendar
        aria-label="Seleccionar fecha"
        value={selectedValue}
        onChange={handleChange}
        className={cn(
          "w-full max-w-[320px] rounded-2xl border border-outline bg-surface p-3 text-on-surface",
          className
        )}
      >
        <header className="flex items-center justify-between pb-3">
          <Button
            slot="previous"
            aria-label="Mes anterior"
            className="p-1.5 rounded-xl text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-colors data-focus-visible:ring-2 data-focus-visible:ring-ring outline-none"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Heading className="text-sm font-semibold capitalize text-on-surface" />
          <Button
            slot="next"
            aria-label="Mes siguiente"
            className="p-1.5 rounded-xl text-on-surface-variant hover:bg-surface-variant hover:text-on-surface transition-colors data-focus-visible:ring-2 data-focus-visible:ring-ring outline-none"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </header>

        <CalendarGrid weekdayStyle="short" className="w-full border-collapse">
          <CalendarGridHeader>
            {(day) => (
              <CalendarHeaderCell className="pb-2 text-center text-[11px] font-semibold uppercase text-on-surface-variant">
                {day}
              </CalendarHeaderCell>
            )}
          </CalendarGridHeader>
          <CalendarGridBody>
            {(date) => (
              <CalendarCell
                date={date}
                className={cn(
                  "flex h-9 w-9 mx-auto items-center justify-center rounded-xl text-sm font-medium transition-colors outline-none cursor-pointer",
                  "data-outside-month:hidden",
                  "data-hovered:bg-surface-variant",
                  "data-selected:bg-primary data-selected:text-on-primary data-selected:font-semibold",
                  "data-disabled:opacity-40 data-disabled:cursor-not-allowed",
                  "data-focus-visible:ring-2 data-focus-visible:ring-ring"
                )}
              />
            )}
          </CalendarGridBody>
        </CalendarGrid>
      </Calendar>
    </I18nProvider>
  );
}
