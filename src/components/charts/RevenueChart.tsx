"use client";

import React, { useState } from "react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// ---------- Types ----------
interface RevenueDataPoint {
  year: string;
  revenue: number;       // 売上高（百万円）
  operatingProfit: number; // 営業利益（百万円）
  operatingMargin: number; // 営業利益率（%）
  netIncome?: number;     // 純利益（百万円）
}

interface RevenueChartProps {
  data: RevenueDataPoint[];
  title?: string;
  className?: string;
}

// ---------- Helpers ----------
const formatYen = (value: number): string => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}兆`;
  if (value >= 10_000) return `${(value / 10_000).toFixed(0)}億`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}千万`;
  return `${value}百万`;
};

const formatYenFull = (value: number): string => {
  return `¥${value.toLocaleString("ja-JP")}百万`;
};

// ---------- Custom Tooltip ----------
const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-2 text-sm font-semibold text-gray-900 dark:text-slate-100">
        {label}年度
      </p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center gap-2 text-sm">
          <span
            className="inline-block h-3 w-3 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-600 dark:text-slate-400">
            {entry.name}:
          </span>
          <span className="font-medium text-gray-900 dark:text-slate-100">
            {entry.name.includes("率")
              ? `${entry.value.toFixed(1)}%`
              : formatYenFull(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

// ---------- Component ----------
export default function RevenueChart({
  data,
  title = "売上・利益推移",
  className = "",
}: RevenueChartProps) {
  const [showNetIncome, setShowNetIncome] = useState(false);

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
          {title}
        </h3>
        {data.some((d) => d.netIncome !== undefined) && (
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={showNetIncome}
              onChange={(e) => setShowNetIncome(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            純利益を表示
          </label>
        )}
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={360}>
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 12, left: 12, bottom: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-gray-200 dark:stroke-slate-700"
          />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 12 }}
            className="fill-gray-600 dark:fill-slate-400"
          />
          <YAxis
            yAxisId="left"
            tickFormatter={formatYen}
            tick={{ fontSize: 12 }}
            className="fill-gray-600 dark:fill-slate-400"
            label={{
              value: "金額",
              angle: -90,
              position: "insideLeft",
              style: { fontSize: 12 },
            }}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tickFormatter={(v: number) => `${v}%`}
            tick={{ fontSize: 12 }}
            className="fill-gray-600 dark:fill-slate-400"
            domain={[0, "auto"]}
            label={{
              value: "利益率",
              angle: 90,
              position: "insideRight",
              style: { fontSize: 12 },
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
          />

          {/* 売上高 - 棒グラフ */}
          <Bar
            yAxisId="left"
            dataKey="revenue"
            name="売上高"
            fill="#6366f1"
            radius={[4, 4, 0, 0]}
            barSize={32}
          />

          {/* 営業利益 - 棒グラフ */}
          <Bar
            yAxisId="left"
            dataKey="operatingProfit"
            name="営業利益"
            fill="#22d3ee"
            radius={[4, 4, 0, 0]}
            barSize={32}
          />

          {/* 純利益 - 棒グラフ（オプション） */}
          {showNetIncome && (
            <Bar
              yAxisId="left"
              dataKey="netIncome"
              name="純利益"
              fill="#a78bfa"
              radius={[4, 4, 0, 0]}
              barSize={32}
            />
          )}

          {/* 営業利益率 - 折れ線 */}
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="operatingMargin"
            name="営業利益率"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 4, fill: "#f59e0b" }}
            activeDot={{ r: 6 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
