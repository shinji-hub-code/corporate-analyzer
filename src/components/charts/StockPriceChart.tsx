"use client";

import React, { useState, useMemo } from "react";
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ---------- Types ----------
interface StockDataPoint {
  date: string;
  close: number;
  volume: number;
  ma5?: number;
  ma25?: number;
  ma75?: number;
}

type PeriodKey = "1M" | "3M" | "6M" | "1Y" | "3Y" | "5Y";

interface StockPriceChartProps {
  data: StockDataPoint[];
  ticker: string;
  className?: string;
}

// ---------- Helpers ----------
const periodDays: Record<PeriodKey, number> = {
  "1M": 30,
  "3M": 90,
  "6M": 180,
  "1Y": 365,
  "3Y": 1095,
  "5Y": 1825,
};

const PERIODS: PeriodKey[] = ["1M", "3M", "6M", "1Y", "3Y", "5Y"];

const formatVolume = (v: number): string => {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(0)}K`;
  return String(v);
};

// ---------- Tooltip ----------
const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string; dataKey: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-1 text-xs font-semibold text-gray-900 dark:text-slate-100">
        {label}
      </p>
      {payload
        .filter((e) => e.value != null)
        .map((entry, idx) => (
          <div key={idx} className="flex items-center gap-2 text-xs">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-gray-500 dark:text-slate-400">
              {entry.name}:
            </span>
            <span className="font-medium text-gray-900 dark:text-slate-100">
              {entry.dataKey === "volume"
                ? formatVolume(entry.value)
                : `¥${entry.value.toLocaleString("ja-JP")}`}
            </span>
          </div>
        ))}
    </div>
  );
};

// ---------- Component ----------
export default function StockPriceChart({
  data,
  ticker,
  className = "",
}: StockPriceChartProps) {
  const [period, setPeriod] = useState<PeriodKey>("1Y");
  const [showMA, setShowMA] = useState(true);
  const [showVolume, setShowVolume] = useState(true);

  const filteredData = useMemo(() => {
    const days = periodDays[period];
    return data.slice(-days);
  }, [data, period]);

  // Price change info
  const priceChange = useMemo(() => {
    if (filteredData.length < 2) return { value: 0, percent: 0 };
    const first = filteredData[0].close;
    const last = filteredData[filteredData.length - 1].close;
    return {
      value: last - first,
      percent: ((last - first) / first) * 100,
    };
  }, [filteredData]);

  const isPositive = priceChange.value >= 0;

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
            {ticker} 株価チャート
          </h3>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900 dark:text-slate-100">
              ¥{filteredData.length > 0 ? filteredData[filteredData.length - 1].close.toLocaleString("ja-JP") : "---"}
            </span>
            <span
              className={`text-sm font-semibold ${isPositive ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
            >
              {isPositive ? "+" : ""}
              {priceChange.value.toLocaleString("ja-JP")} ({isPositive ? "+" : ""}
              {priceChange.percent.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* MA Toggle */}
          <label className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={showMA}
              onChange={(e) => setShowMA(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-gray-300 text-primary-600"
            />
            移動平均
          </label>
          <label className="flex items-center gap-1.5 text-xs text-gray-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={showVolume}
              onChange={(e) => setShowVolume(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-gray-300 text-primary-600"
            />
            出来高
          </label>
        </div>
      </div>

      {/* Period Tabs */}
      <div className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-slate-700/50">
        {PERIODS.map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              period === p
                ? "bg-white text-gray-900 shadow dark:bg-slate-600 dark:text-slate-100"
                : "text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={380}>
        <ComposedChart
          data={filteredData}
          margin={{ top: 8, right: 8, left: 8, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-gray-200 dark:stroke-slate-700"
          />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10 }}
            interval="preserveStartEnd"
            className="fill-gray-500 dark:fill-slate-500"
          />
          <YAxis
            yAxisId="price"
            domain={["auto", "auto"]}
            tickFormatter={(v: number) => `¥${v.toLocaleString()}`}
            tick={{ fontSize: 10 }}
            className="fill-gray-500 dark:fill-slate-500"
          />
          {showVolume && (
            <YAxis
              yAxisId="volume"
              orientation="right"
              tickFormatter={formatVolume}
              tick={{ fontSize: 10 }}
              className="fill-gray-500 dark:fill-slate-500"
            />
          )}
          <Tooltip content={<CustomTooltip />} />

          {/* Volume */}
          {showVolume && (
            <Bar
              yAxisId="volume"
              dataKey="volume"
              name="出来高"
              fill="#94a3b8"
              fillOpacity={0.3}
              barSize={2}
            />
          )}

          {/* Price Line */}
          <Line
            yAxisId="price"
            type="monotone"
            dataKey="close"
            name="終値"
            stroke={isPositive ? "#10b981" : "#ef4444"}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />

          {/* Moving Averages */}
          {showMA && (
            <>
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="ma5"
                name="MA5"
                stroke="#f59e0b"
                strokeWidth={1}
                dot={false}
                strokeDasharray="2 2"
              />
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="ma25"
                name="MA25"
                stroke="#8b5cf6"
                strokeWidth={1}
                dot={false}
                strokeDasharray="4 2"
              />
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="ma75"
                name="MA75"
                stroke="#ec4899"
                strokeWidth={1}
                dot={false}
                strokeDasharray="6 2"
              />
            </>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
