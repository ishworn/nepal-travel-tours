"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from "lucide-react";

type PickerMode = "range" | "single";

interface TravelDatePickerProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputClassName?: string;
}

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatMonthYear(year: number, month: number): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month, 1));
}

export function TravelDatePicker({
  id = "travel-date-picker",
  name = "travelDate",
  value,
  onChange,
  placeholder = "Select travel date or date range...",
  inputClassName,
}: TravelDatePickerProps) {
  const todayMidnight = useMemo(() => startOfDay(new Date()), []);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<PickerMode>("range");
  const [viewYear, setViewYear] = useState(() => todayMidnight.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => todayMidnight.getMonth());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const effectiveStart = value ? startDate : null;
  const effectiveEnd = value ? endDate : null;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHoverDate(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setHoverDate(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const canGoPrevMonth =
    viewYear > todayMidnight.getFullYear() ||
    (viewYear === todayMidnight.getFullYear() && viewMonth > todayMidnight.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const calendarDays = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<Date | null> = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(new Date(viewYear, viewMonth, d));
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handleModeSwitch = (nextMode: PickerMode) => {
    setMode(nextMode);
    setHoverDate(null);
    if (nextMode === "single" && effectiveStart) {
      setEndDate(null);
      onChange(formatShortDate(effectiveStart));
    }
  };

  const handleDayClick = (day: Date) => {
    if (day < todayMidnight) return;

    if (mode === "single") {
      setStartDate(day);
      setEndDate(null);
      setHoverDate(null);
      onChange(formatShortDate(day));
      setIsOpen(false);
      return;
    }

    // Date Range mode
    if (!effectiveStart || (effectiveStart && effectiveEnd)) {
      setStartDate(day);
      setEndDate(null);
      onChange(formatShortDate(day));
    } else if (day < effectiveStart) {
      setStartDate(day);
      setEndDate(null);
      onChange(formatShortDate(day));
    } else if (isSameDay(day, effectiveStart)) {
      setEndDate(null);
      onChange(formatShortDate(day));
    } else {
      setEndDate(day);
      setHoverDate(null);
      onChange(`${formatShortDate(effectiveStart)} – ${formatShortDate(day)}`);
    }
  };

  const handleClear = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setStartDate(null);
    setEndDate(null);
    setHoverDate(null);
    onChange("");
  };

  const previewEnd = useMemo(() => {
    if (mode !== "range" || !effectiveStart || effectiveEnd || !hoverDate) {
      return effectiveEnd;
    }
    return hoverDate > effectiveStart ? hoverDate : null;
  }, [mode, effectiveStart, effectiveEnd, hoverDate]);

  const baseInputClasses =
    inputClassName ||
    "w-full rounded-xl border border-stone-300 bg-stone-50 pl-10 pr-10 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all cursor-pointer";

  return (
    <div ref={containerRef} className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
        <CalendarIcon className="h-4 w-4" />
      </span>

      <input
        id={id}
        name={name}
        type="text"
        readOnly
        value={value}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen((prev) => !prev);
          }
        }}
        placeholder={placeholder}
        aria-haspopup="dialog"
        className={baseInputClasses}
      />

      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear selected travel dates"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700 transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {/* Calendar Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Select preferred travel dates"
          className="absolute right-0 sm:left-0 z-50 mt-2 w-full min-w-[290px] sm:w-[330px] rounded-2xl border border-stone-200 bg-white p-4 text-stone-900 shadow-2xl ring-1 ring-black/5 animate-fade-in"
        >
          {/* Mode Toggle: Date Range vs Single Date */}
          <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch("range")}
              className={`rounded-lg py-1.5 text-xs font-bold transition-all cursor-pointer ${
                mode === "range"
                  ? "bg-white text-emerald-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Date Range
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch("single")}
              className={`rounded-lg py-1.5 text-xs font-bold transition-all cursor-pointer ${
                mode === "single"
                  ? "bg-white text-emerald-900 shadow-xs"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Single Date
            </button>
          </div>

          {/* Month Navigation Header */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={handlePrevMonth}
              disabled={!canGoPrevMonth}
              aria-label="Previous month"
              className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm font-bold text-stone-900">
              {formatMonthYear(viewYear, viewMonth)}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Labels */}
          <div className="mb-1.5 grid grid-cols-7 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[11px] font-bold uppercase tracking-wider text-stone-400"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div
            className="grid grid-cols-7 gap-y-1 text-center"
            onMouseLeave={() => setHoverDate(null)}
          >
            {calendarDays.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} className="h-9" />;
              }

              const isPast = day < todayMidnight;
              const isToday = isSameDay(day, todayMidnight);
              const isStart = isSameDay(day, effectiveStart);
              const isEnd = isSameDay(day, effectiveEnd);
              const isInConfirmedRange =
                mode === "range" &&
                effectiveStart &&
                effectiveEnd &&
                day > effectiveStart &&
                day < effectiveEnd;
              const isInHoverRange =
                mode === "range" &&
                effectiveStart &&
                !effectiveEnd &&
                previewEnd &&
                day > effectiveStart &&
                day <= previewEnd;

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleDayClick(day)}
                  onMouseEnter={() => {
                    if (!isPast && mode === "range" && effectiveStart && !effectiveEnd) {
                      setHoverDate(day);
                    }
                  }}
                  aria-label={formatShortDate(day)}
                  aria-pressed={isStart || isEnd}
                  className={`relative flex h-9 w-full items-center justify-center text-xs font-semibold transition-all ${
                    isPast
                      ? "text-stone-300 cursor-not-allowed"
                      : isStart || isEnd
                      ? "rounded-lg bg-orange-600 text-white font-bold shadow-sm cursor-pointer"
                      : isInConfirmedRange
                      ? "bg-orange-100 text-orange-950 cursor-pointer"
                      : isInHoverRange
                      ? "bg-orange-50 text-orange-900 cursor-pointer"
                      : "rounded-lg text-stone-700 hover:bg-stone-100 cursor-pointer"
                  } ${isToday && !isStart && !isEnd ? "ring-1 ring-emerald-600/50 rounded-lg" : ""}`}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>

          {/* Footer Hint & Actions */}
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
            <span className="text-[11px] text-stone-500 truncate">
              {mode === "range"
                ? effectiveStart && !effectiveEnd
                  ? "Select end date"
                  : value || "Pick start & end dates"
                : value || "Pick your travel date"}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {value && (
                <button
                  type="button"
                  onClick={() => handleClear()}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setHoverDate(null);
                }}
                className="rounded-lg bg-emerald-800 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
