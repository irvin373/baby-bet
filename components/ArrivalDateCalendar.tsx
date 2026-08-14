"use client";

import { useState } from "react";
import { GUESS_RANGE_MONTHS } from "@/lib/dateRange";

const WEEKDAY_LABELS = ["D", "L", "M", "X", "J", "V", "S"];

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toDateStr(year: number, month: number, day: number): string {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function ArrivalDateCalendar({
  value,
  onChange,
}: {
  value: string;
  onChange: (date: string) => void;
}) {
  const selectedMonthIndex = GUESS_RANGE_MONTHS.findIndex(
    ({ year, month }) => value.startsWith(`${year}-${pad(month + 1)}`)
  );
  const [viewIndex, setViewIndex] = useState(
    selectedMonthIndex >= 0 ? selectedMonthIndex : 0
  );

  const { year, month, label } = GUESS_RANGE_MONTHS[viewIndex];
  const firstWeekday = new Date(year, month, 1).getDay();
  const totalDays = daysInMonth(year, month);
  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  return (
    <div className="mb-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setViewIndex((i) => Math.max(0, i - 1))}
          disabled={viewIndex === 0}
          className="px-2 text-lg text-gray-500 disabled:opacity-25"
        >
          ‹
        </button>
        <span className="font-hand text-lg">{label}</span>
        <button
          type="button"
          onClick={() =>
            setViewIndex((i) => Math.min(GUESS_RANGE_MONTHS.length - 1, i + 1))
          }
          disabled={viewIndex === GUESS_RANGE_MONTHS.length - 1}
          className="px-2 text-lg text-gray-500 disabled:opacity-25"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-gray-500">
        {WEEKDAY_LABELS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day === null) return <span key={`empty-${i}`} />;
          const dateStr = toDateStr(year, month, day);
          const selected = dateStr === value;
          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onChange(dateStr)}
              className={`rounded-md py-1 text-sm ${
                selected
                  ? "bg-black text-white"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
