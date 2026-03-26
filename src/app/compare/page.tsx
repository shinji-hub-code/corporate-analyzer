"use client";

import React, { useState, useMemo } from "react";
import FinancialRadar from "@/components/charts/FinancialRadar";
import ComparisonBar from "@/components/charts/ComparisonBar";
import PositioningMap from "@/components/charts/PositioningMap";

// ============================
// Types
// ============================
interface CompanyData {
  id: string;
  name: string;
  ticker: string;
  sector: string;
  color: string;
  metrics: {
    revenue: number;
    operatingProfit: number;
    netIncome: number;
    roe: number;
    roa: number;
    per: number;
    pbr: number;
    marketCap: number;
    operatingMargin: number;
    dividendYield: number;
    debtToEquity: number;
  };
  radarScores: {
    profitability: number;
    safety: number;
    growth: number;
    efficiency: number;
    dividend: number;
    valuation: number;
  };
}

type MetricKey = keyof CompanyData["metrics"];
type SortDirection = "asc" | "desc";

// ============================
// Constants
// ============================
const COLORS = ["#6366f1", "#22d3ee", "#f59e0b", "#ef4444", "#10b981"];

const METRIC_LABELS: Record<MetricKey, { label: string; unit: string }> = {
  revenue: { label: "売上高", unit: "百万円" },
  operatingProfit: { label: "営業利益", unit: "百万円" },
  netIncome: { label: "純利益", unit: "百万円" },
  roe: { label: "ROE", unit: "%" },
  roa: { label: "ROA", unit: "%" },
  per: { label: "PER", unit: "倍" },
  pbr: { label: "PBR", unit: "倍" },
  marketCap: { label: "時価総額", unit: "百万円" },
  operatingMargin: { label: "営業利益率", unit: "%" },
  dividendYield: { label: "配当利回り", unit: "%" },
  debtToEquity: { label: "D/Eレシオ", unit: "倍" },
};

const AXIS_OPTIONS = Object.entries(METRIC_LABELS).map(([key, val]) => ({
  key,
  label: val.label,
  unit: val.unit,
}));

// ============================
// Mock data
// ============================
const ALL_COMPANIES: CompanyData[] = [
  {
    id: "toyota",
    name: "トヨタ自動車",
    ticker: "7203",
    sector: "輸送用機器",
    color: COLORS[0],
    metrics: {
      revenue: 46300,
      operatingProfit: 5800,
      netIncome: 5200,
      roe: 15.8,
      roa: 5.2,
      per: 10.2,
      pbr: 1.15,
      marketCap: 42_500_000,
      operatingMargin: 12.5,
      dividendYield: 2.8,
      debtToEquity: 2.0,
    },
    radarScores: {
      profitability: 78,
      safety: 82,
      growth: 72,
      efficiency: 85,
      dividend: 68,
      valuation: 60,
    },
  },
  {
    id: "honda",
    name: "本田技研工業",
    ticker: "7267",
    sector: "輸送用機器",
    color: COLORS[1],
    metrics: {
      revenue: 20428,
      operatingProfit: 1382,
      netIncome: 1107,
      roe: 11.2,
      roa: 3.8,
      per: 8.5,
      pbr: 0.72,
      marketCap: 8_200_000,
      operatingMargin: 6.8,
      dividendYield: 3.5,
      debtToEquity: 1.8,
    },
    radarScores: {
      profitability: 65,
      safety: 70,
      growth: 60,
      efficiency: 68,
      dividend: 55,
      valuation: 72,
    },
  },
  {
    id: "nissan",
    name: "日産自動車",
    ticker: "7201",
    sector: "輸送用機器",
    color: COLORS[2],
    metrics: {
      revenue: 12685,
      operatingProfit: 568,
      netIncome: 420,
      roe: 7.5,
      roa: 2.1,
      per: 6.8,
      pbr: 0.42,
      marketCap: 2_100_000,
      operatingMargin: 4.5,
      dividendYield: 4.2,
      debtToEquity: 2.5,
    },
    radarScores: {
      profitability: 45,
      safety: 50,
      growth: 40,
      efficiency: 52,
      dividend: 35,
      valuation: 65,
    },
  },
  {
    id: "suzuki",
    name: "スズキ",
    ticker: "7269",
    sector: "輸送用機器",
    color: COLORS[3],
    metrics: {
      revenue: 5300,
      operatingProfit: 490,
      netIncome: 380,
      roe: 13.5,
      roa: 5.8,
      per: 12.1,
      pbr: 1.42,
      marketCap: 3_500_000,
      operatingMargin: 9.2,
      dividendYield: 1.8,
      debtToEquity: 0.8,
    },
    radarScores: {
      profitability: 72,
      safety: 85,
      growth: 65,
      efficiency: 75,
      dividend: 42,
      valuation: 55,
    },
  },
  {
    id: "subaru",
    name: "SUBARU",
    ticker: "7270",
    sector: "輸送用機器",
    color: COLORS[4],
    metrics: {
      revenue: 4260,
      operatingProfit: 410,
      netIncome: 310,
      roe: 12.0,
      roa: 4.5,
      per: 7.5,
      pbr: 0.85,
      marketCap: 1_800_000,
      operatingMargin: 9.6,
      dividendYield: 3.0,
      debtToEquity: 0.6,
    },
    radarScores: {
      profitability: 70,
      safety: 88,
      growth: 55,
      efficiency: 72,
      dividend: 60,
      valuation: 68,
    },
  },
];

// ============================
// Helpers
// ============================
function formatMetricValue(value: number, unit: string): string {
  if (unit === "百万円") {
    if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}兆`;
    if (Math.abs(value) >= 10_000) return `${(value / 10_000).toFixed(0)}億`;
    return `${value.toLocaleString("ja-JP")}百万`;
  }
  if (unit === "%") return `${value.toFixed(1)}%`;
  if (unit === "倍") return `${value.toFixed(2)}倍`;
  return value.toLocaleString("ja-JP");
}

// ============================
// Page Component
// ============================
export default function ComparePage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    "toyota",
    "honda",
    "nissan",
  ]);
  const [comparisonMetric, setComparisonMetric] = useState<MetricKey>("revenue");
  const [tableSortKey, setTableSortKey] = useState<MetricKey>("revenue");
  const [tableSortDir, setTableSortDir] = useState<SortDirection>("desc");
  const [searchQuery, setSearchQuery] = useState("");

  const selectedCompanies = ALL_COMPANIES.filter((c) =>
    selectedIds.includes(c.id)
  );

  const toggleCompany = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 5) return prev;
      return [...prev, id];
    });
  };

  const filteredAvailableCompanies = ALL_COMPANIES.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.ticker.includes(searchQuery)
  );

  // ---- Radar chart data ----
  const radarData = [
    "profitability",
    "safety",
    "growth",
    "efficiency",
    "dividend",
    "valuation",
  ].map((axis) => {
    const point: Record<string, string | number> = { axis, fullMark: 100 };
    selectedCompanies.forEach((c) => {
      point[c.id] = c.radarScores[axis as keyof CompanyData["radarScores"]];
    });
    return point;
  });

  const radarCompanies = selectedCompanies.map((c) => ({
    key: c.id,
    name: c.name,
    color: c.color,
  }));

  // ---- Bar chart data ----
  const barData = [
    {
      label: METRIC_LABELS[comparisonMetric].label,
      ...Object.fromEntries(
        selectedCompanies.map((c) => [c.id, c.metrics[comparisonMetric]])
      ),
    },
  ];

  // ---- Comparison table data (sorted) ----
  const sortedCompanies = useMemo(() => {
    return [...selectedCompanies].sort((a, b) => {
      const aVal = a.metrics[tableSortKey];
      const bVal = b.metrics[tableSortKey];
      return tableSortDir === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [selectedCompanies, tableSortKey, tableSortDir]);

  const handleTableSort = (key: MetricKey) => {
    if (tableSortKey === key) {
      setTableSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setTableSortKey(key);
      setTableSortDir("desc");
    }
  };

  // ---- Positioning map data ----
  const positioningCompanies = selectedCompanies.map((c) => ({
    name: c.name,
    ticker: c.ticker,
    color: c.color,
    metrics: c.metrics as unknown as Record<string, number>,
    marketCap: c.metrics.marketCap,
  }));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ========== Page Header ========== */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
            競合比較分析
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            最大5社まで選択して比較分析ができます
          </p>
        </div>

        {/* ========== Company Selector ========== */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">
              企業を選択（{selectedIds.length}/5）
            </h2>
            <input
              type="text"
              placeholder="企業名・証券コードで検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {filteredAvailableCompanies.map((c) => {
              const isSelected = selectedIds.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => toggleCompany(c.id)}
                  disabled={!isSelected && selectedIds.length >= 5}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    isSelected
                      ? "border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-700 dark:bg-primary-900/20 dark:text-primary-400"
                      : selectedIds.length >= 5
                        ? "cursor-not-allowed border-gray-200 text-gray-400 dark:border-slate-700 dark:text-slate-600"
                        : "border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-primary-50 dark:border-slate-600 dark:text-slate-300 dark:hover:border-primary-700 dark:hover:bg-primary-900/20"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: isSelected ? c.color : "#d1d5db",
                    }}
                  />
                  <span>{c.name}</span>
                  <span className="font-mono text-xs text-gray-400 dark:text-slate-500">
                    {c.ticker}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedCompanies.length < 2 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-20 text-center dark:border-slate-600">
            <p className="text-lg font-semibold text-gray-500 dark:text-slate-400">
              2社以上選択してください
            </p>
            <p className="mt-1 text-sm text-gray-400 dark:text-slate-500">
              比較分析を行うには最低2社の選択が必要です
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* ========== Comparison Metric Selector ========== */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
                比較軸:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(METRIC_LABELS) as MetricKey[]).map((key) => (
                  <button
                    key={key}
                    onClick={() => setComparisonMetric(key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      comparisonMetric === key
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                    }`}
                  >
                    {METRIC_LABELS[key].label}
                  </button>
                ))}
              </div>
            </div>

            {/* ========== Charts Row ========== */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Radar Chart */}
              <FinancialRadar
                data={radarData}
                companies={radarCompanies}
                title="財務指標レーダーチャート"
              />

              {/* Bar Chart */}
              <ComparisonBar
                data={barData}
                companies={radarCompanies}
                title={`${METRIC_LABELS[comparisonMetric].label}の比較`}
                unit={
                  METRIC_LABELS[comparisonMetric].unit === "百万円"
                    ? "yen"
                    : METRIC_LABELS[comparisonMetric].unit === "%"
                      ? "percent"
                      : METRIC_LABELS[comparisonMetric].unit === "倍"
                        ? "times"
                        : undefined
                }
              />
            </div>

            {/* ========== Positioning Map ========== */}
            <PositioningMap
              companies={positioningCompanies}
              axisOptions={AXIS_OPTIONS}
              defaultXAxis="revenue"
              defaultYAxis="roe"
            />

            {/* ========== Comparison Table ========== */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
              <div className="border-b border-gray-200 p-4 dark:border-slate-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
                  比較テーブル
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50">
                      <th className="whitespace-nowrap px-4 py-3 text-left font-semibold text-gray-700 dark:text-slate-300">
                        企業名
                      </th>
                      {(Object.keys(METRIC_LABELS) as MetricKey[]).map(
                        (key) => (
                          <th
                            key={key}
                            onClick={() => handleTableSort(key)}
                            className="cursor-pointer whitespace-nowrap px-4 py-3 text-right font-semibold text-gray-700 transition hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400"
                          >
                            <div>{METRIC_LABELS[key].label}</div>
                            <div className="text-[10px] font-normal text-gray-400 dark:text-slate-500">
                              {METRIC_LABELS[key].unit}
                            </div>
                            {tableSortKey === key && (
                              <span className="ml-1 text-xs">
                                {tableSortDir === "asc" ? "▲" : "▼"}
                              </span>
                            )}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedCompanies.map((company, idx) => (
                      <tr
                        key={company.id}
                        className={`border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-slate-700/50 dark:hover:bg-slate-700/30 ${
                          idx % 2 === 0 ? "" : "bg-gray-50/50 dark:bg-slate-800/30"
                        }`}
                      >
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: company.color }}
                            />
                            <span className="font-semibold text-gray-900 dark:text-slate-100">
                              {company.name}
                            </span>
                            <span className="font-mono text-xs text-gray-400 dark:text-slate-500">
                              {company.ticker}
                            </span>
                          </div>
                        </td>
                        {(Object.keys(METRIC_LABELS) as MetricKey[]).map(
                          (key) => {
                            // Highlight best value
                            const values = sortedCompanies.map(
                              (c) => c.metrics[key]
                            );
                            const bestValue =
                              key === "debtToEquity" || key === "per"
                                ? Math.min(...values)
                                : Math.max(...values);
                            const isBest = company.metrics[key] === bestValue;

                            return (
                              <td
                                key={key}
                                className={`whitespace-nowrap px-4 py-3 text-right ${
                                  isBest
                                    ? "font-bold text-primary-600 dark:text-primary-400"
                                    : "text-gray-700 dark:text-slate-300"
                                }`}
                              >
                                {formatMetricValue(
                                  company.metrics[key],
                                  METRIC_LABELS[key].unit
                                )}
                              </td>
                            );
                          }
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
