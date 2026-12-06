"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import type { Matcher } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { formatDateLong } from "@/lib/datetime";

/**
 * Date picker that works with ISO date strings (YYYY-MM-DD, WIB calendar date).
 */
function DatePicker({
  value,
  onChange,
  placeholder = "Pilih tanggal",
  disabled,
  id,
  className,
  "aria-invalid": ariaInvalid,
}: {
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  disabled?: Matcher | Matcher[];
  id?: string;
  className?: string;
  "aria-invalid"?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const selected = value ? isoToLocalDate(value) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-invalid={ariaInvalid}
          className={cn(
            "h-11 w-full justify-start rounded-xl px-3.5 text-left font-normal",
            !value && "text-muted-foreground",
            className,
          )}
        >
          <CalendarDays className="size-4 opacity-70" />
          {value ? formatDateLong(value) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          captionLayout="dropdown"
          startMonth={new Date(1930, 0)}
          endMonth={new Date(new Date().getFullYear() + 1, 11)}
          disabled={disabled}
          onSelect={(date) => {
            onChange(date ? localDateToIso(date) : undefined);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

/** Calendar widgets use local Date objects at midnight; convert to/from ISO date strings. */
function isoToLocalDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

function localDateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export { DatePicker, isoToLocalDate, localDateToIso };
