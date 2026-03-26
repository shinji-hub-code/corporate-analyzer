"use client";

import React, { useState } from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Label,
  Cell,
} from "recharts";

// ---------- Types ----------
interface CompanyPoint {
  name: string;
  ticker: string;
  color: string;
  metrics: Record<string, number>;
  marketCap: number; // 時価総額（バブルサイズ用）
}

interface AxisOption {
  key: string;
  label: string;
  unit?: string;
}

interface PositioningMapProps {
  companies: CompanyPoint[];
  axisOptions: AxisOption[];
  defaultXAxis?: string;
  defaultYAxis?: string;
  title?: string;
  className?: string;
}

// ---------- Tooltip ----------
const CustomTooltip = ({
  active,
  payload,
  xLabel,
  yLabel,
}: {
  active?: boolean;
  payload?: Array<{
    payload: {
      name: string;
      ticker: string;
      x: number;
      y: number;
      z: number;
    };
  }>;
  xLabel: string;
  yLabel: string;
}) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-800">
      <p className="mb-1 text-sm font-bold text-gray-900 dark:text-slate-100">
        {d.name} ({d.ticker})
      </p>
      <div className="space-y-0.5 text-xs text-gray-600 dark:text-slate-400">
        <p>
          {xLabel}: <span className="font-medium text-gray-900 dark:text-slate-200">{d.x.toLocaleString("ja-JP")}</span>
        </p>
        <p>
          {yLabel}: <span className="font-medium text-gray-900 dark:text-slate-200">{d.y.toLocaleString("ja-JP")}</span>
        </p>
        <p>
          時価総額: <span className="font-medium text-gray-900 dark:text-slate-200">¥{formatMarketCap(d.z)}</span>
        </p>
      </div>
    </div>
  );
};

const formatMarketCap = (v: number): string => {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}兆`;
  if (v >= 10_000) return `${(v / 10_000).toFixed(0)}億`;
  return `${v.toLocaleString("ja-JP")}百万`;
};

// ---------- Custom label ----------
const renderCustomLabel = (props: {
  cx: number;
  cy: number;
  payload: { name: string };
}) => {
  const { cx, cy, payload } = props;
  return (
    <text
      x={cx}
      y={cy - 14}
      textAnchor="middle"
      fontSize={11}
      fontWeight={600}
      className="fill-gray-700 dark:fill-slate-300"
    >
      {payload.name}
    </text>
  );
};

// ---------- Component ----------
export default function PositioningMap({
  companies,
  axisOptions,
  defaultXAxis,
  defaultYAxis,
  title = "ポジショニングマップ",
  className = "",
}: PositioningMapProps) {
  const [xAxis, setXAxis] = useState(defaultXAxis ?? axisOptions[0]?.key ?? "");
  const [yAxis, setYAxis] = useState(defaultYAxis ?? axisOptions[1]?.key ?? "");

  const xOption = axisOptions.find((o) => o.key === xAxis);
  const yOption = axisOptions.find((o) => o.key === yAxis);

  const chartData = companies.map((c) => ({
    name: c.name,
    ticker: c.ticker,
    color: c.color,
    x: c.metrics[xAxis] ?? 0,
    y: c.metrics[yAxis] ?? 0,
    z: c.marketCap,
  }));

  // Z range for bubble sizing
  const marketCaps = companies.map((c) => c.marketCap);
  const minZ = Math.min(...marketCaps);
  const maxZ = Math.max(...marketCaps);

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
          {title}
        </h3>
        <div className="flex flex-wrap gap-3">
          {/* X Axis selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
              X軸:
            </span>
            <select
              value={xAxis}
              onChange={(e) => setXAxis(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              {axisOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          {/* Y Axis selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-500 dark:text-slate-400">
              Y軸:
            </span>
            <select
              value={yAxis}
              onChange={(e) => setYAxis(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            >
              {axisOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Scatter Chart */}
      <ResponsiveContainer width="100%" height={420}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 40, left: 20 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-gray-200 dark:stroke-slate-700"
          />
          <XAxis
            type="number"
            dataKey="x"
            tick={{ fontSize: 11 }}
            className="fill-gray-500 dark:fill-slate-500"
          >
            <Label
              value={xOption?.label ?? ""}
              position="bottom"
              offset={10}
              style={{ fontSize: 12 }}
              className="fill-gray-700 dark:fill-slate-300"
            />
          </XAxis>
          <YAxis
            type="number"
            dataKey="y"
            tick={{ fontSize: 11 }}
            className="fill-gray-500 dark:fill-slate-500"
          >
            <Label
              value={yOption?.label ?? ""}
              angle={-90}
              position="insideLeft"
              offset={-5}
              style={{ fontSize: 12 }}
              className="fill-gray-700 dark:fill-slate-300"
            />
          </YAxis>
          <ZAxis
            type="number"
            dataKey="z"
            domain={[minZ, maxZ]}
            range={[100, 800]}
          />
          <Tooltip
            content={
              <CustomTooltip
                xLabel={xOption?.label ?? ""}
                yLabel={yOption?.label ?? ""}
              />
            }
          />
          <Scatter
            data={chartData}
            label={renderCustomLabel}
          >
            {chartData.map((entry, idx) => (
              <Cell
                key={idx}
                fill={entry.color}
                fillOpacity={0.6}
                stroke={entry.color}
                strokeWidth={2}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>

      {/* Size legend */}
      <p className="mt-2 text-center text-xs text-gray-400 dark:text-slate-500">
        バブルサイズ = 時価総額
      </p>
    </div>
  );
}
