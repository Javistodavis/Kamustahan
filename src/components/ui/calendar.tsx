"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-4 md:p-6 rounded-2xl border shadow-xl bg-white w-full", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 w-full",
        month: "space-y-6 w-full",
        month_caption: "flex justify-center pt-2 relative items-center mb-6",
        caption_label: "text-lg font-bold text-secondary tracking-tight",
        nav: "flex items-center justify-between absolute inset-x-0 top-2 px-2 z-20 pointer-events-none",
        button_previous: cn(
          buttonVariants({ variant: "outline" }),
          "h-10 w-10 bg-white p-0 opacity-100 transition-all rounded-full border-primary/20 flex items-center justify-center cursor-pointer shadow-sm hover:bg-primary/10 hover:border-primary/50 pointer-events-auto"
        ),
        button_next: cn(
          buttonVariants({ variant: "outline" }),
          "h-10 w-10 bg-white p-0 opacity-100 transition-all rounded-full border-primary/20 flex items-center justify-center cursor-pointer shadow-sm hover:bg-primary/10 hover:border-primary/50 pointer-events-auto"
        ),
        month_grid: "w-full border-collapse",
        weekdays: "flex w-full mb-4",
        weekday:
          "text-muted-foreground rounded-md flex-1 font-bold text-[0.7rem] md:text-[0.8rem] uppercase tracking-widest text-center",
        week: "flex w-full mt-2 gap-1",
        day: "flex-1 aspect-square text-center text-sm p-0 relative focus-within:relative focus-within:z-10",
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "h-full w-full p-0 font-medium aria-selected:opacity-100 hover:bg-primary/10 hover:text-primary transition-all duration-200 rounded-xl flex items-center justify-center"
        ),
        selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground font-bold shadow-lg scale-105",
        today: "bg-accent/40 text-accent-foreground font-black border-2 border-primary/20",
        outside:
          "day-outside text-muted-foreground/30 opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground",
        disabled: "text-muted-foreground opacity-20 cursor-not-allowed",
        range_middle:
          "aria-selected:bg-accent aria-selected:text-accent-foreground",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) => {
          if (orientation === 'left') return <ChevronLeft className="h-6 w-6 text-primary" />;
          return <ChevronRight className="h-6 w-6 text-primary" />;
        }
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }
