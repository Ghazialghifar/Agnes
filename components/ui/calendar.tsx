"use client";

import * as React from "react";
import { DayPicker } from "react-day-picker";
import { id as localeId } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Calendar built on react-day-picker, styled with Tailwind and Indonesian locale.
 * Cell modifiers (selected/today/disabled) are applied on the <td>, so the inner
 * button is styled through child selectors.
 */
function Calendar({ className, classNames, showOutsideDays = true, ...props }: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      locale={localeId}
      showOutsideDays={showOutsideDays}
      className={cn("w-full", className)}
      classNames={{
        root: "w-full",
        months: "relative flex flex-col gap-4",
        month: "flex w-full flex-col gap-3",
        month_caption: "flex h-10 items-center justify-center",
        caption_label: "text-[15px] font-semibold capitalize",
        nav: "absolute inset-x-0 top-0 flex items-center justify-between",
        button_previous:
          "inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-30",
        button_next:
          "inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:opacity-30",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "flex-1 pb-2 text-center text-xs font-medium text-muted-foreground uppercase",
        week: "mt-1 flex w-full",
        day: "group/day relative flex aspect-square flex-1 items-center justify-center p-0.5 text-center",
        day_button:
          "inline-flex size-full max-h-12 max-w-12 items-center justify-center rounded-full text-sm font-medium transition-colors outline-none hover:bg-sage-100 focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:hover:bg-transparent",
        selected: "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary",
        today: "[&>button]:ring-1 [&>button]:ring-sage-400",
        outside: "text-muted-foreground/50",
        disabled: "text-muted-foreground/40 [&>button]:line-through [&>button]:decoration-muted-foreground/30",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation, className: chevronClass }) =>
          orientation === "left" ? (
            <ChevronLeft className={cn("size-5", chevronClass)} aria-hidden />
          ) : (
            <ChevronRight className={cn("size-5", chevronClass)} aria-hidden />
          ),
      }}
      {...props}
    />
  );
}

export { Calendar };
