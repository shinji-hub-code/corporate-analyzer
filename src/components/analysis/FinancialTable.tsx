"use client";

import React, { useState, useMemo } from "react";

// ---------- Types ----------
interface FinancialRow {
  year: string;
  revenue: number;
  operatingProfit: number;
  netIncome: number;
  totalAssets: number;
  equity: number;
  eps: number;
  bps: number;
  roe: number;
  roa: number;
  operatingMargin: number;
  debtToEquity: number;
  [key: string]: string | number;
}

type SortDirection = "asc" | "desc";

interface ColumnDef {
  key: string;
  label: string;
  unit: string;
  format: (v: number) => string;
}

interface FinancialTableProps {
  data: FinancialRow[];
  title?: string;
  className?: string;
}

// ---------- Helpers ----------
const formatYen = (v: number): string => {
  if (Math.abs(v) >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}兆`;
  if (Math.abs(v) >= 10_000) return `${(v / 10_000).toFixed(0)}億`;
  return `${v.toLocaleString("ja-JP")}百万`;
};

const formatPercent = (v: number): string => `${v.toFixed(1)}%`;
const formatNumber = (v: number): string => v.toLocaleString("ja-JP", { maximumFractionDigits: 1 });
const formatTimes = (v: number): string => `${v.toFixed(2)}倍`;

const COLUMNS: ColumnDef[] = [
  { key: "revenue", label: "売上高", unit: "百万円", format: formatYen },
  { key: "operatingProfit", label: "営業利益", unit: "百万円", format: formatYen },
  { key: "netIncome", label: "純利益", unit: "百万円", format: formatYen },
  { key: "totalAssets", label: "総資産", unit: "百万円", format: formatYen },
  { key: "equity", label: "純資産", unit: "百万円", format: formatYen },
  { key: "eps", label: "EPS", unit: "円", format: formatNumber },
  { key: "bps", label: "BPS", unit: "円", format: formatNumber },
  { key: "roe", label: "ROE", unit: "%", format: formatPercent },
  { key: "roa", label: "ROA", unit: "%", format: formatPercent },
  { key: "operatingMargin", label: "営業利益率", unit: "%", format: formatPercent },
  { key: "debtToEquity", label: "D/Eレシオ", unit: "倍", format: formatTimes },
];

// ---------- YoY Change Badge ----------
function YoYBadge({ current, previous }: { current: number; previous: number }) {
  if (previous === 0) return null;
  const change = ((current - previous) / Math.abs(previous)) * 100;
  const isPositive = change >= 0;

  return (
    <span
      className={`ml-1 inline-flex items-center rounded px-1 py-0.5 text-[10px] font-semibold ${
        isPositive
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
          : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
      }`}
    >
      {isPositive ? "+" : ""}
      {change.toFixed(1)}%
    </span>
  );
}

// ---------- Component ----------
export default function FinancialTable({
  data,
  title = "財務データ一覧",
  className = "",
}: FinancialTableProps) {
  const [sortKey, setSortKey] = useState<string>("year");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");
  const [filter, setFilter] = useState("");
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    new Set(COLUMNS.map((c) => c.key))
  );

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const toggleColumn = (key: string) => {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const sortedData = useMemo(() => {
    let filtered = data;
    if (filter) {
      filtered = data.filter((row) =>
        row.year.toLowerCase().includes(filter.toLowerCase())
      );
    }

    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDir === "asc" ? aVal - bVal : bVal - aVal;
      }
      return sortDir === "asc"
        ? String(aVal).localeCompare(String(bVal))
        : String(bVal).localeCompare(String(aVal));
    });
  }, [data, sortKey, sortDir, filter]);

  const activeColumns = COLUMNS.filter((c) => visibleColumns.has(c.key));

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4 dark:border-slate-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
          {title}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {/* Year filter */}
          <input
            type="text"
            placeholder="年度で検索..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
          />
          {/* Column filter dropdown */}
          <details className="relative">
            <summary className="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 dark:border-slate-600 dark:text-slate-300">
              列を選択
            </summary>
            <div className="absolute right-0 z-20 mt-1 w-48 rounded-lg border border-gray-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-800">
              {COLUMNS.map((col) => (
                <label
                  key={col.key}
                  className="flex items-center gap-2 rounded px-2 py-1 text-xs hover:bg-gray-50 dark:hover:bg-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={visibleColumns.has(col.key)}
                    onChange={() => toggleColumn(col.key)}
                    className="h-3.5 w-3.5 rounded border-gray-300 text-primary-600"
                  />
                  <span className="text-gray-700 dark:text-slate-300">
                    {col.label}
                  </span>
                </label>
              ))}
            </div>
          </details>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50">
              <th
                onClick={() => handleSort("year")}
                className="cursor-pointer whitespace-nowrap px-4 py-3 text-left font-semibold text-gray-700 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400"
              >
                年度
                {sortKey === "year" && (
                  <span className="ml-1">{sortDir === "asc" ? "▲" : "▼"}</span>
                )}
              </th>
              {activeColumns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className="cursor-pointer whitespace-nowrap px-4 py-3 text-right font-semibold text-gray-700 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400"
                >
                  <div>{col.label}</div>
                  <div className="text-[10px] font-normal text-gray-400 dark:text-slate-500">
                    {col.unit}
                  </div>
                  {sortKey === col.key && (
                    <span className="ml-1">{sortDir === "asc" ? "▲" : "▼"}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, rowIdx) => {
              const prevRow = data.find(
                (d) => parseInt(d.year) === parseInt(row.year) - 1
              );

              return (
                <tr
                  key={row.year}
                  className={`border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-slate-700/50 dark:hover:bg-slate-700/30 ${
                    rowIdx % 2 === 0 ? "" : "bg-gray-50/50 dark:bg-slate-800/30"
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900 dark:text-slate-100">
                    {row.year}
                  </td>
                  {activeColumns.map((col) => {
                    const val = row[col.key] as number;
                    const prevVal = prevRow
                      ? (prevRow[col.key] as number)
                      : undefined;

                    return (
                      <td
                        key={col.key}
                        className="whitespace-nowrap px-4 py-3 text-right text-gray-700 dark:text-slate-300"
                      >
                        {col.format(val)}
                        {prevVal !== undefined && (
                          <YoYBadge current={val} previous={prevVal} />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {sortedData.length === 0 && (
        <div className="flex items-center justify-center py-12 text-sm text-gray-400 dark:text-slate-500">
          データがありません
        </div>
      )}
    </div>
  );
}
