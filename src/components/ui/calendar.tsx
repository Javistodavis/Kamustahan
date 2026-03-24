"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker, useDayPicker } from "react-day-picker"
import { format } from "date-fns"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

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
      className={cn("p-6 md:p-8 rounded-2xl border shadow-2xl bg-white w-full max-w-full", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0 w-full",
        month: "space-y-6 w-full",
        month_grid: "w-full border-collapse",
        weekdays: "flex w-full mb-4",
        weekday:
          "text-muted-foreground rounded-md flex-1 font-bold text-[0.7rem] md:text-[0.8rem] uppercase tracking-[0.2em] text-center",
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
        Caption: ({ displayMonth }) => {
          const { goToMonth, nextMonth, previousMonth } = useDayPicker();
          return (
            <div className="flex flex-row items-center gap-3 px-2 py-4 mb-4">
              <div className="text-xl font-bold text-secondary tracking-tight whitespace-nowrap">
                {format(displayMonth, 'MMMM yyyy')}
              </div>
              <div className="flex flex-row items-center gap-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-9 w-9 rounded-full text-primary hover:bg-primary/10 transition-all flex items-center justify-center" 
                  disabled={!previousMonth}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    previousMonth && goToMonth(previousMonth);
                  }}
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-9 w-9 rounded-full text-primary hover:bg-primary/10 transition-all flex items-center justify-center" 
                  disabled={!nextMonth}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    nextMonth && goToMonth(nextMonth);
                  }}
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </div>
            </div>
          );
        }
      }}
      {...props}
    />
  )
}
Calendar.displayName = "Calendar"

export { Calendar }