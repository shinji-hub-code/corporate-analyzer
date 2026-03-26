"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// ---------- Types ----------
interface ComparisonDataPoint {
  label: string;
  [companyKey: string]: string | number;
}

interface CompanyEntry {
  key: string;
  name: string;
  color: string;
}

type SortMode = "none" | "asc" | "desc";
type LayoutMode = "vertical" | "horizontal";

interface ComparisonBarProps {
  data: ComparisonDataPoint[];
  companies: CompanyEntry[];
  title?: string;
  unit?: string;
  className?: string;
}

// ---------- Helpers ----------
const COLORS = [
  "#6366f1",
  "#22d3ee",
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#8b5cf6",
  "#ec4899",
];

const formatValue = (value: number, unit?: string): string => {
  if (unit === "yen") {
    if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}兆`;
    if (Math.abs(value) >= 10_000) return `${(value / 10_000).toFixed(0)}億`;
    return `${value.toLocaleString("ja-JP")}百万`;
  }
  if (unit === "percent") return `${value.toFixed(1)}%`;
  if (unit === "times") return `${value.toFixed(1)}倍`;
  return value.toLocaleString("ja-JP");
};

// ---------- Custom Tooltip ----------
const CustomTooltip = ({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  unit?: string;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-1 text-sm font-semibold text-gray-900 dark:text-slate-100">
        {label}
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-sm">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-600 dark:text-slate-400">
            {entry.name}:
          </span>
          <span className="font-medium text-gray-900 dark:text-slate-100">
            {formatValue(entry.value, unit)}
          </span>
        </div>
      ))}
    </div>
  );
};

// ---------- Component ----------
export default function ComparisonBar({
  data,
  companies,
  title = "比較チャート",
  unit,
  className = "",
}: ComparisonBarProps) {
  const [layout, setLayout] = useState<LayoutMode>("vertical");
  const [sortMode, setSortMode] = useState<SortMode>("none");

  const sortedData = useMemo(() => {
    if (sortMode === "none") return data;

    return [...data].sort((a, b) => {
      const sumA = companies.reduce(
        (s, c) => s + (typeof a[c.key] === "number" ? (a[c.key] as number) : 0),
        0
      );
      const sumB = companies.reduce(
        (s, c) => s + (typeof b[c.key] === "number" ? (b[c.key] as number) : 0),
        0
      );
      return sortMode === "asc" ? sumA - sumB : sumB - sumA;
    });
  }, [data, companies, sortMode]);

  const cycleSortMode = () => {
    setSortMode((prev) =>
      prev === "none" ? "desc" : prev === "desc" ? "asc" : "none"
    );
  };

  const sortLabel =
    sortMode === "none"
      ? "ソート: なし"
      : sortMode === "desc"
        ? "ソート: 降順"
        : "ソート: 昇順";

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
          {title}
        </h3>
        <div className="flex gap-2">
          {/* Layout Toggle */}
          <button
            onClick={() =>
              setLayout((l) => (l === "vertical" ? "horizontal" : "vertical"))
            }
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {layout === "vertical" ? "横棒に切替" : "縦棒に切替"}
          </button>
          {/* Sort Toggle */}
          <button
            onClick={cycleSortMode}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {sortLabel}
          </button>
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={layout === "horizontal" ? sortedData.length * 60 + 60 : 360}>
        <BarChart
          data={sortedData}
          layout={layout === "horizontal" ? "vertical" : "horizontal"}
          margin={{ top: 8, right: 12, left: 12, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-gray-200 dark:stroke-slate-700"
          />

          {layout === "horizontal" ? (
            <>
              <XAxis type="number" tickFormatter={(v) => formatValue(v, unit)} tick={{ fontSize: 11 }} />
              <YAxis dataKey="label" type="category" width={100} tick={{ fontSize: 11 }} />
            </>
          ) : (
            <>
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => formatValue(v, unit)} tick={{ fontSize: 11 }} />
            </>
          )}

          <Tooltip content={<CustomTooltip unit={unit} />} />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />

          {companies.map((company, idx) => (
            <Bar
              key={company.key}
              dataKey={company.key}
              name={company.name}
              fill={company.color || COLORS[idx % COLORS.length]}
              radius={layout === "horizontal" ? [0, 4, 4, 0] : [4, 4, 0, 0]}
              barSize={layout === "horizontal" ? 18 : 28}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
