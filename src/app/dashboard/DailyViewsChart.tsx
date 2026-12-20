"use client";

import { useState } from "react";

interface DailyViewPoint {
  day: string;
  count: number;
}

export function DailyViewsChart({ data }: { data: DailyViewPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-[190px] flex items-center justify-center text-[13px] text-[#71717A]">
        No traffic recorded yet.
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.count), 1);
  const sortedCounts = [...data.map((d) => d.count)].sort((a, b) => b - a);
  const highlightThreshold = sortedCounts[Math.min(3, sortedCounts.length - 1)] ?? max;

  const active = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div className="flex flex-col h-[196px] justify-between">
      {/* Subtle live hover readout */}
      <div className="h-5 flex items-center justify-end text-[12px] text-[#71717A]">
        {active ? (
          <span>
            <strong className="font-bold text-[#0A0A0B]">{active.count.toLocaleString()}</strong>{" "}
            views · {active.day}
          </span>
        ) : (
          <span>Last {data.length} days</span>
        )}
      </div>

      {/* FigCraft Capsule Bar Chart */}
      <div className="flex-1 flex items-end justify-between gap-2 sm:gap-3 pt-3 pb-1">
        {data.map((point, idx) => {
          const pct = Math.max(14, Math.round((point.count / max) * 100));
          const isHighlight = point.count >= highlightThreshold && point.count > 0;
          const isHovered = hoveredIdx === idx;

          return (
            <button
              key={point.day}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              aria-label={`${point.day}: ${point.count} views`}
              className="flex-1 h-full flex items-end justify-center group cursor-pointer focus:outline-none"
            >
              <span
                style={{ height: `${pct}%` }}
                className={`w-full max-w-[26px] rounded-full transition-all duration-200 ${
                  isHighlight
                    ? "bg-[#0A0A0B]"
                    : "bg-[#E6E6E0] group-hover:bg-[#C8C8C0]"
                } ${isHovered ? "scale-y-[1.03] opacity-90" : ""}`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
