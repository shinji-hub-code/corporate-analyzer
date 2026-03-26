"use client";

import React from "react";

// ---------- Types ----------
interface HealthIndicator {
  label: string;
  value: number;   // 0-100
  maxValue?: number;
}

interface HealthScoreProps {
  score: number; // 0-100
  grade: "A" | "B" | "C" | "D" | "E";
  indicators: HealthIndicator[];
  title?: string;
  className?: string;
}

// ---------- Helpers ----------
const gradeColors: Record<string, { ring: string; text: string; bg: string }> = {
  A: { ring: "#10b981", text: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-100 dark:bg-emerald-900/30" },
  B: { ring: "#22d3ee", text: "text-cyan-600 dark:text-cyan-400", bg: "bg-cyan-100 dark:bg-cyan-900/30" },
  C: { ring: "#f59e0b", text: "text-amber-600 dark:text-amber-400", bg: "bg-amber-100 dark:bg-amber-900/30" },
  D: { ring: "#f97316", text: "text-orange-600 dark:text-orange-400", bg: "bg-orange-100 dark:bg-orange-900/30" },
  E: { ring: "#ef4444", text: "text-red-600 dark:text-red-400", bg: "bg-red-100 dark:bg-red-900/30" },
};

const getBarColor = (value: number): string => {
  if (value >= 70) return "bg-emerald-500";
  if (value >= 50) return "bg-amber-500";
  if (value >= 30) return "bg-orange-500";
  return "bg-red-500";
};

const getBarColorDark = (value: number): string => {
  if (value >= 70) return "dark:bg-emerald-400";
  if (value >= 50) return "dark:bg-amber-400";
  if (value >= 30) return "dark:bg-orange-400";
  return "dark:bg-red-400";
};

// ---------- Circular Progress ----------
function CircularProgress({
  score,
  grade,
  size = 160,
}: {
  score: number;
  grade: string;
  size?: number;
}) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const colors = gradeColors[grade] ?? gradeColors.C;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Background ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-gray-200 dark:stroke-slate-700"
          strokeWidth={strokeWidth}
        />
        {/* Progress ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.ring}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      {/* Center text */}
      <div className="absolute flex flex-col items-center">
        <span className={`text-4xl font-bold ${colors.text}`}>{grade}</span>
        <span className="text-sm font-medium text-gray-500 dark:text-slate-400">
          {score}点
        </span>
      </div>
    </div>
  );
}

// ---------- Component ----------
export default function HealthScore({
  score,
  grade,
  indicators,
  title = "財務健全性スコア",
  className = "",
}: HealthScoreProps) {
  const colors = gradeColors[grade] ?? gradeColors.C;

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-slate-100">
        {title}
      </h3>

      <div className="flex flex-col items-center gap-6 md:flex-row">
        {/* Circular score */}
        <div className="flex flex-col items-center gap-3">
          <CircularProgress score={score} grade={grade} />
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
          >
            {grade === "A"
              ? "非常に健全"
              : grade === "B"
                ? "健全"
                : grade === "C"
                  ? "標準"
                  : grade === "D"
                    ? "注意"
                    : "警戒"}
          </span>
        </div>

        {/* Indicator bars */}
        <div className="flex-1 space-y-3 w-full">
          {indicators.map((indicator) => {
            const max = indicator.maxValue ?? 100;
            const pct = Math.min((indicator.value / max) * 100, 100);

            return (
              <div key={indicator.label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700 dark:text-slate-300">
                    {indicator.label}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-slate-100">
                    {indicator.value}
                    {max === 100 ? "点" : ` / ${max}`}
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${getBarColor(pct)} ${getBarColorDark(pct)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
