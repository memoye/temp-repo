"use client";

import * as React from "react";
import { CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { to12HourFormat } from "@/lib/datetime-utils";

interface DateTimePickerProps {
  value?: Date;
  onChange?: (date?: Date) => void;
  /**
   *  Array of disabled times in "HH:mm" format
   * */
  disabledTimes?: string[];
  /**
   *  Custom time slots, defaults to 30-minute intervals
   * */
  timeSlots?: string[];
  placeholder?: string;
  className?: string;
}

// Default time slots (30-minute intervals from 9 AM to 6 PM)
const defaultTimeSlots = [
  "00:00",
  "00:30",
  "01:00",
  "01:30",
  "02:00",
  "02:30",
  "03:00",
  "03:30",
  "04:00",
  "04:30",
  "05:00",
  "05:30",
  "06:00",
  "06:30",
  "07:00",
  "07:30",
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
  "21:30",
  "22:00",
  "22:30",
  "23:00",
  "23:30",
];

export function DateTimePicker({
  value,
  onChange,
  disabledTimes = [],
  timeSlots = defaultTimeSlots,
  placeholder = "Select date and time",
  className,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(value);
  const [selectedTime, setSelectedTime] = React.useState<string | undefined>(
    value ? format(value, "HH:mm") : undefined,
  );

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date && selectedTime) {
      const [hours, minutes] = selectedTime.split(":").map(Number);
      const newDateTime = new Date(date);
      newDateTime.setHours(hours, minutes, 0, 0);
      onChange?.(newDateTime);
    }
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    if (selectedDate) {
      const [hours, minutes] = time.split(":").map(Number);
      const newDateTime = new Date(selectedDate);
      newDateTime.setHours(hours, minutes, 0, 0);
      onChange?.(newDateTime);
      setOpen(false);
    }
  };

  const formatDateTime = (date: Date | undefined, time: string | undefined) => {
    if (!date || !time) return placeholder;

    return `${format(date, "PPP")} at ${to12HourFormat(time)}`;
  };

  const isTimeDisabled = (time: string) => {
    return disabledTimes.includes(time);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-between text-left font-normal",
            !selectedDate && "text-muted-foreground",
            className,
          )}
        >
          {formatDateTime(selectedDate, selectedTime)}
          <CalendarIcon className="mr-2 h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            captionLayout="dropdown"
            autoFocus
            className="rounded-md rounded-r-none border-r"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-2 border-b p-3">
              <Clock className="size-3" />
              <span className="text-xs font-medium">Select Time</span>
            </div>
            <div
              className="h-[300px] max-w-30 overflow-y-auto overscroll-contain"
              style={{ scrollbarWidth: "thin" }}
              onWheel={(e) => {
                e.currentTarget.scrollTop += e.deltaY;
              }}
            >
              <div className="h-full space-y-1 p-2">
                {timeSlots.map((time) => (
                  <Button
                    key={time}
                    variant={selectedTime === time ? "default" : "ghost"}
                    className={cn(
                      "w-full justify-start text-xs",
                      isTimeDisabled(time) && "cursor-not-allowed opacity-50",
                    )}
                    size="sm"
                    disabled={isTimeDisabled(time)}
                    onClick={() => handleTimeSelect(time)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                    }}
                  >
                    {to12HourFormat(time)}
                  </Button>
                ))}
              </div>
            </div>
            {/* <ScrollArea className="h-[300px] w-[120px] overflow-y-auto p-2">
              {timeSlots.map((time) => (
                <Button
                  key={time}
                  variant={selectedTime === time ? "default" : "ghost"}
                  className={cn(
                    "mb-1 w-full justify-start text-sm",
                    isTimeDisabled(time) && "cursor-not-allowed opacity-50",
                  )}
                  disabled={isTimeDisabled(time)}
                  onClick={() => handleTimeSelect(time)}
                >
                  {time}
                </Button>
              ))}
            </ScrollArea> */}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
