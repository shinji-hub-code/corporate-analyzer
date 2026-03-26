"use client";

import React from "react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

// ---------- Types ----------
interface RadarDataPoint {
  axis: string;
  fullMark: number;
  [companyKey: string]: string | number;
}

interface CompanyEntry {
  key: string;
  name: string;
  color: string;
}

interface FinancialRadarProps {
  data: RadarDataPoint[];
  companies: CompanyEntry[];
  title?: string;
  className?: string;
}

// ---------- Tooltip ----------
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
            {entry.value.toFixed(1)}
          </span>
        </div>
      ))}
    </div>
  );
};

// ---------- Axis Labels ----------
const AXIS_LABELS: Record<string, string> = {
  profitability: "収益性",
  safety: "安全性",
  growth: "成長性",
  efficiency: "効率性",
  dividend: "配当",
  valuation: "バリュエーション",
};

// ---------- Component ----------
export default function FinancialRadar({
  data,
  companies,
  title = "財務指標レーダーチャート",
  className = "",
}: FinancialRadarProps) {
  const displayData = data.map((d) => ({
    ...d,
    axis: AXIS_LABELS[d.axis] ?? d.axis,
  }));

  return (
    <div
      className={`rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800 ${className}`}
    >
      <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-slate-100">
        {title}
      </h3>

      <ResponsiveContainer width="100%" height={400}>
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={displayData}>
          <PolarGrid className="stroke-gray-300 dark:stroke-slate-600" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fontSize: 12 }}
            className="fill-gray-700 dark:fill-slate-300"
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fontSize: 10 }}
            className="fill-gray-500 dark:fill-slate-500"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />

          {companies.map((company) => (
            <Radar
              key={company.key}
              name={company.name}
              dataKey={company.key}
              stroke={company.color}
              fill={company.color}
              fillOpacity={0.15}
              strokeWidth={2}
              dot={{ r: 3, fill: company.color }}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>

      {/* Legend supplement */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-gray-500 dark:text-slate-500 sm:grid-cols-6">
        {displayData.map((d) => (
          <div key={d.axis} className="text-center">
            {d.axis}
          </div>
        ))}
      </div>
    </div>
  );
}
