"use client";

import React, { useState, useEffect } from "react";
import RevenueChart from "@/components/charts/RevenueChart";
import StockPriceChart from "@/components/charts/StockPriceChart";
import FinancialRadar from "@/components/charts/FinancialRadar";
import HealthScore from "@/components/charts/HealthScore";
import ComparisonBar from "@/components/charts/ComparisonBar";
import FinancialTable from "@/components/analysis/FinancialTable";
import SWOTCard from "@/components/analysis/SWOTCard";
import NewsList from "@/components/analysis/NewsCard";

// ============================
// Types
// ============================
type PlanType = "FREE" | "BASIC" | "PRO";
type TabKey = "overview" | "financial" | "competitors" | "news" | "ai-report";

interface CompanyInfo {
  name: string;
  ticker: string;
  sector: string;
  industry: string;
  description: string;
  stockPrice: number;
  priceChange: number;
  priceChangePercent: number;
  marketCap: number;
  per: number;
  pbr: number;
  dividendYield: number;
  volume: number;
  high52w: number;
  low52w: number;
}

// ============================
// Mock Data
// ============================
const MOCK_COMPANY: CompanyInfo = {
  name: "トヨタ自動車",
  ticker: "7203",
  sector: "輸送用機器",
  industry: "自動車",
  description:
    "世界最大級の自動車メーカー。ハイブリッド車のパイオニアとして知られ、水素燃料電池車やEVなど次世代モビリティにも積極投資。",
  stockPrice: 2845,
  priceChange: 35,
  priceChangePercent: 1.25,
  marketCap: 42_500_000,
  per: 10.2,
  pbr: 1.15,
  dividendYield: 2.8,
  volume: 15_230_000,
  high52w: 3120,
  low52w: 2180,
};

const MOCK_REVENUE_DATA = [
  { year: "2019", revenue: 29929, operatingProfit: 2442, operatingMargin: 8.2, netIncome: 1882 },
  { year: "2020", revenue: 27214, operatingProfit: 2197, operatingMargin: 8.1, netIncome: 2076 },
  { year: "2021", revenue: 31379, operatingProfit: 2995, operatingMargin: 9.5, netIncome: 2850 },
  { year: "2022", revenue: 37154, operatingProfit: 2725, operatingMargin: 7.3, netIncome: 2451 },
  { year: "2023", revenue: 45095, operatingProfit: 5353, operatingMargin: 11.9, netIncome: 4944 },
  { year: "2024", revenue: 46300, operatingProfit: 5800, operatingMargin: 12.5, netIncome: 5200 },
];

const MOCK_STOCK_DATA = Array.from({ length: 365 }, (_, i) => {
  const date = new Date("2024-01-01");
  date.setDate(date.getDate() + i);
  const base = 2500 + Math.sin(i / 30) * 200 + i * 0.8;
  const noise = (Math.random() - 0.5) * 80;
  const close = Math.round(base + noise);
  return {
    date: date.toISOString().slice(0, 10),
    close,
    volume: Math.round(10_000_000 + Math.random() * 10_000_000),
    ma5: Math.round(base + 10),
    ma25: Math.round(base - 20),
    ma75: Math.round(base - 60),
  };
});

const MOCK_FINANCIAL_TABLE = MOCK_REVENUE_DATA.map((d) => ({
  year: d.year,
  revenue: d.revenue,
  operatingProfit: d.operatingProfit,
  netIncome: d.netIncome,
  totalAssets: Math.round(d.revenue * 1.8),
  equity: Math.round(d.revenue * 0.6),
  eps: Math.round(d.netIncome / 14.5),
  bps: Math.round((d.revenue * 0.6) / 14.5),
  roe: parseFloat(((d.netIncome / (d.revenue * 0.6)) * 100).toFixed(1)),
  roa: parseFloat(((d.netIncome / (d.revenue * 1.8)) * 100).toFixed(1)),
  operatingMargin: d.operatingMargin,
  debtToEquity: parseFloat(((d.revenue * 1.2) / (d.revenue * 0.6)).toFixed(2)),
}));

const MOCK_RADAR_DATA = [
  { axis: "profitability", fullMark: 100, toyota: 78, honda: 65, nissan: 45 },
  { axis: "safety", fullMark: 100, toyota: 82, honda: 70, nissan: 50 },
  { axis: "growth", fullMark: 100, toyota: 72, honda: 60, nissan: 40 },
  { axis: "efficiency", fullMark: 100, toyota: 85, honda: 68, nissan: 52 },
  { axis: "dividend", fullMark: 100, toyota: 68, honda: 55, nissan: 35 },
  { axis: "valuation", fullMark: 100, toyota: 60, honda: 72, nissan: 65 },
];

const MOCK_RADAR_COMPANIES = [
  { key: "toyota", name: "トヨタ自動車", color: "#6366f1" },
  { key: "honda", name: "本田技研工業", color: "#22d3ee" },
  { key: "nissan", name: "日産自動車", color: "#f59e0b" },
];

const MOCK_HEALTH = {
  score: 78,
  grade: "B" as const,
  indicators: [
    { label: "収益性", value: 82 },
    { label: "安全性", value: 75 },
    { label: "成長性", value: 72 },
    { label: "効率性", value: 85 },
    { label: "配当性向", value: 68 },
    { label: "バリュエーション", value: 60 },
  ],
};

const MOCK_COMPARISON_DATA = [
  { label: "売上高", toyota: 46300, honda: 20428, nissan: 12685 },
  { label: "営業利益", toyota: 5800, honda: 1382, nissan: 568 },
  { label: "時価総額", toyota: 42500000, honda: 8200000, nissan: 2100000 },
];

const MOCK_SWOT = {
  strengths: [
    "世界トップクラスの販売台数とブランド力",
    "ハイブリッド技術での圧倒的優位性",
    "トヨタ生産方式(TPS)による高い生産効率",
    "豊富なキャッシュフローと強固な財務基盤",
  ],
  weaknesses: [
    "BEV（バッテリーEV）対応が競合比で遅れ気味",
    "ソフトウェア・コネクテッド分野での人材不足",
    "日本市場依存度が高い",
  ],
  opportunities: [
    "水素エネルギー関連の成長ポテンシャル",
    "モビリティサービス(MaaS)への展開",
    "新興国市場での需要拡大",
  ],
  threats: [
    "テスラ・中国BYDなどEV専業メーカーの台頭",
    "各国のEV規制強化",
    "半導体不足・サプライチェーンリスク",
    "為替リスク（円高による収益圧迫）",
  ],
};

const MOCK_NEWS = [
  {
    id: "1",
    title: "トヨタ、次世代全固体電池の量産開始を2027年に前倒し",
    source: "日本経済新聞",
    publishedAt: "2026-03-07T09:00:00Z",
    url: "#",
    summary: "トヨタ自動車は全固体電池の量産開始時期を従来計画から1年前倒しし、2027年に開始すると発表した。",
    sentiment: "positive" as const,
    sentimentScore: 0.82,
  },
  {
    id: "2",
    title: "2026年2月のグローバル販売台数、前年同期比5.2%増",
    source: "ロイター",
    publishedAt: "2026-03-05T14:30:00Z",
    url: "#",
    summary: "トヨタの2月グローバル販売台数が前年比で増加。北米市場でのハイブリッド車が好調。",
    sentiment: "positive" as const,
    sentimentScore: 0.65,
  },
  {
    id: "3",
    title: "米国の対日関税引き上げ検討、自動車業界に影響か",
    source: "Bloomberg",
    publishedAt: "2026-03-04T07:15:00Z",
    url: "#",
    summary: "米国政府が対日自動車関税の引き上げを検討。日本の自動車メーカーへの影響が懸念される。",
    sentiment: "negative" as const,
    sentimentScore: -0.58,
  },
  {
    id: "4",
    title: "ウーブン・バイ・トヨタ、自動運転Level4の公道実証を開始",
    source: "TechCrunch Japan",
    publishedAt: "2026-03-01T11:00:00Z",
    url: "#",
    summary: "トヨタの子会社ウーブンが東京都内で自動運転Level4の公道実証実験を開始した。",
    sentiment: "positive" as const,
    sentimentScore: 0.71,
  },
  {
    id: "5",
    title: "自動車部品のサプライチェーン、正常化が進む",
    source: "日経ビジネス",
    publishedAt: "2026-02-28T16:00:00Z",
    url: "#",
    sentiment: "neutral" as const,
    sentimentScore: 0.1,
  },
];

// ============================
// Tab definitions
// ============================
const TAB_CONFIG: { key: TabKey; label: string; minPlan: PlanType }[] = [
  { key: "overview", label: "概要", minPlan: "FREE" },
  { key: "financial", label: "財務分析", minPlan: "BASIC" },
  { key: "competitors", label: "競合比較", minPlan: "BASIC" },
  { key: "news", label: "ニュース", minPlan: "BASIC" },
  { key: "ai-report", label: "AIレポート", minPlan: "PRO" },
];

const PLAN_ORDER: PlanType[] = ["FREE", "BASIC", "PRO"];

function canAccessTab(userPlan: PlanType, minPlan: PlanType): boolean {
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(minPlan);
}

const PLAN_BADGE: Record<PlanType, { label: string; color: string }> = {
  FREE: { label: "FREE", color: "bg-gray-200 text-gray-700 dark:bg-slate-700 dark:text-slate-300" },
  BASIC: { label: "BASIC", color: "bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400" },
  PRO: { label: "PRO", color: "bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400" },
};

// ============================
// Helper: format market cap
// ============================
function formatMarketCap(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}兆円`;
  if (v >= 10_000) return `${(v / 10_000).toFixed(0)}億円`;
  return `${v.toLocaleString("ja-JP")}百万円`;
}

// ============================
// Page Component
// ============================
export default function AnalysisPage({
  params,
}: {
  params: { ticker: string };
}) {
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [userPlan] = useState<PlanType>("BASIC"); // Simulated plan
  const [reportText, setReportText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const company = MOCK_COMPANY;

  useEffect(() => {
    // Simulate API loading
    const timer = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const handleGenerateReport = () => {
    setIsGenerating(true);
    // Simulate AI report generation
    let generated = "";
    const fullText = `# ${company.name}（${company.ticker}）投資分析レポート\n\n## エグゼクティブサマリー\n\n${company.name}は世界最大級の自動車メーカーとして、安定した収益基盤と強固な財務体質を維持しています。ハイブリッド車市場での圧倒的シェアを背景に、2024年度は過去最高益を更新する見込みです。\n\n## 財務分析\n\n- **売上高**: 前年比2.7%増の46,300百万ドルと堅調\n- **営業利益率**: 12.5%と高水準を維持\n- **ROE**: 15.8%と資本効率も良好\n\n## リスク要因\n\n1. EV市場での競争激化\n2. 為替変動リスク\n3. 規制環境の変化\n\n## 投資判断\n\n**評価: 買い推奨**\n\n現在のPER 10.2倍は同業他社比で割安水準にあり、中長期的な成長ポテンシャルを考慮すると魅力的な投資機会と判断します。`;

    let idx = 0;
    const interval = setInterval(() => {
      if (idx < fullText.length) {
        generated += fullText[idx];
        setReportText(generated);
        idx++;
      } else {
        clearInterval(interval);
        setIsGenerating(false);
      }
    }, 15);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-32 rounded-xl bg-gray-200 dark:bg-slate-700" />
            <div className="h-12 rounded-xl bg-gray-200 dark:bg-slate-700" />
            <div className="h-96 rounded-xl bg-gray-200 dark:bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  const isPositive = company.priceChange >= 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ========== Company Header ========== */}
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex flex-wrap items-start justify-between gap-4">
            {/* Left: Company info */}
            <div>
              <div className="mb-1 flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100">
                  {company.name}
                </h1>
                <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-sm font-mono font-semibold text-gray-600 dark:bg-slate-700 dark:text-slate-300">
                  {params.ticker}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${PLAN_BADGE[userPlan].color}`}
                >
                  {PLAN_BADGE[userPlan].label}プラン
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
                <span className="rounded bg-primary-50 px-2 py-0.5 text-xs font-medium text-primary-700 dark:bg-primary-900/20 dark:text-primary-400">
                  {company.sector}
                </span>
                <span>/</span>
                <span>{company.industry}</span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-slate-400">
                {company.description}
              </p>
            </div>

            {/* Right: Stock price */}
            <div className="text-right">
              <div className="text-3xl font-bold text-gray-900 dark:text-slate-100">
                ¥{company.stockPrice.toLocaleString("ja-JP")}
              </div>
              <div
                className={`mt-1 text-sm font-semibold ${
                  isPositive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-red-600 dark:text-red-400"
                }`}
              >
                {isPositive ? "+" : ""}
                {company.priceChange.toLocaleString("ja-JP")} (
                {isPositive ? "+" : ""}
                {company.priceChangePercent.toFixed(2)}%)
              </div>
              <div className="mt-2 text-xs text-gray-500 dark:text-slate-400">
                出来高: {(company.volume / 1_000_000).toFixed(1)}M
              </div>
            </div>
          </div>

          {/* Key metrics row */}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 dark:border-slate-700 sm:grid-cols-4 lg:grid-cols-6">
            {[
              { label: "時価総額", value: formatMarketCap(company.marketCap) },
              { label: "PER", value: `${company.per.toFixed(1)}倍` },
              { label: "PBR", value: `${company.pbr.toFixed(2)}倍` },
              { label: "配当利回り", value: `${company.dividendYield.toFixed(1)}%` },
              { label: "52週高値", value: `¥${company.high52w.toLocaleString()}` },
              { label: "52週安値", value: `¥${company.low52w.toLocaleString()}` },
            ].map((metric) => (
              <div key={metric.label} className="text-center">
                <div className="text-xs text-gray-500 dark:text-slate-400">
                  {metric.label}
                </div>
                <div className="mt-0.5 text-sm font-bold text-gray-900 dark:text-slate-100">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ========== Tabs ========== */}
        <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl bg-gray-100 p-1 dark:bg-slate-800">
          {TAB_CONFIG.map((tab) => {
            const accessible = canAccessTab(userPlan, tab.minPlan);
            return (
              <button
                key={tab.key}
                onClick={() => accessible && setActiveTab(tab.key)}
                disabled={!accessible}
                className={`relative flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? "bg-white text-gray-900 shadow dark:bg-slate-700 dark:text-slate-100"
                    : accessible
                      ? "text-gray-600 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-200"
                      : "cursor-not-allowed text-gray-400 dark:text-slate-600"
                }`}
              >
                {tab.label}
                {!accessible && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                    {tab.minPlan}+
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ========== Tab Content ========== */}
        <div className="animate-fade-in">
          {/* --- Overview Tab --- */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stock Price Chart */}
              <StockPriceChart data={MOCK_STOCK_DATA} ticker={params.ticker} />

              {/* Key metrics cards */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: "売上高（直近）",
                    value: formatMarketCap(MOCK_REVENUE_DATA[MOCK_REVENUE_DATA.length - 1].revenue),
                    change: "+2.7%",
                    positive: true,
                  },
                  {
                    label: "営業利益率",
                    value: `${MOCK_REVENUE_DATA[MOCK_REVENUE_DATA.length - 1].operatingMargin}%`,
                    change: "+0.6pt",
                    positive: true,
                  },
                  {
                    label: "ROE",
                    value: "15.8%",
                    change: "+1.2pt",
                    positive: true,
                  },
                  {
                    label: "D/Eレシオ",
                    value: "2.00倍",
                    change: "-0.05",
                    positive: true,
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <div className="text-xs text-gray-500 dark:text-slate-400">
                      {card.label}
                    </div>
                    <div className="mt-1 text-xl font-bold text-gray-900 dark:text-slate-100">
                      {card.value}
                    </div>
                    <div
                      className={`mt-1 text-xs font-semibold ${
                        card.positive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      前年比 {card.change}
                    </div>
                  </div>
                ))}
              </div>

              {/* SWOT */}
              <SWOTCard data={MOCK_SWOT} companyName={company.name} />
            </div>
          )}

          {/* --- Financial Tab --- */}
          {activeTab === "financial" && (
            <div className="space-y-6">
              <RevenueChart data={MOCK_REVENUE_DATA} />
              <div className="grid gap-6 lg:grid-cols-2">
                <HealthScore {...MOCK_HEALTH} />
                <FinancialRadar
                  data={MOCK_RADAR_DATA}
                  companies={[MOCK_RADAR_COMPANIES[0]]}
                  title="財務バランス"
                />
              </div>
              <FinancialTable data={MOCK_FINANCIAL_TABLE} />
            </div>
          )}

          {/* --- Competitors Tab --- */}
          {activeTab === "competitors" && (
            <div className="space-y-6">
              <FinancialRadar
                data={MOCK_RADAR_DATA}
                companies={MOCK_RADAR_COMPANIES}
                title="競合比較レーダーチャート"
              />
              <ComparisonBar
                data={MOCK_COMPARISON_DATA}
                companies={MOCK_RADAR_COMPANIES}
                title="主要指標の比較"
                unit="yen"
              />
            </div>
          )}

          {/* --- News Tab --- */}
          {activeTab === "news" && (
            <NewsList items={MOCK_NEWS} />
          )}

          {/* --- AI Report Tab --- */}
          {activeTab === "ai-report" && (
            <div className="space-y-6">
              {!canAccessTab(userPlan, "PRO") ? (
                <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-12 text-center dark:border-amber-700 dark:bg-amber-900/20">
                  <div className="text-4xl">&#128274;</div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
                    PROプランが必要です
                  </h3>
                  <p className="max-w-md text-sm text-gray-600 dark:text-slate-400">
                    AI分析レポート機能はPROプラン（月額¥2,980）でご利用いただけます。
                  </p>
                  <a
                    href="/pricing"
                    className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
                  >
                    プランをアップグレード
                  </a>
                </div>
              ) : (
                <>
                  {/* Generate Button */}
                  {!reportText && !isGenerating && (
                    <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-800">
                      <div className="text-5xl">&#129302;</div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
                        AI分析レポートを生成
                      </h3>
                      <p className="max-w-md text-sm text-gray-600 dark:text-slate-400">
                        {company.name}の財務データ、市場環境、競合情報を基に、AIが包括的な分析レポートを生成します。
                      </p>
                      <button
                        onClick={handleGenerateReport}
                        className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 active:scale-95"
                      >
                        レポートを生成する
                      </button>
                    </div>
                  )}

                  {/* Generating */}
                  {isGenerating && (
                    <div className="mb-4 flex items-center gap-3 rounded-lg bg-primary-50 p-3 dark:bg-primary-900/20">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
                      <span className="text-sm font-medium text-primary-700 dark:text-primary-400">
                        AIがレポートを生成中...
                      </span>
                    </div>
                  )}

                  {/* Report */}
                  {reportText && (
                    <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-800">
                      <div className="prose prose-sm max-w-none dark:prose-invert">
                        {reportText.split("\n").map((line, i) => {
                          if (line.startsWith("# "))
                            return (
                              <h1
                                key={i}
                                className="mb-4 text-xl font-bold text-gray-900 dark:text-slate-100"
                              >
                                {line.slice(2)}
                              </h1>
                            );
                          if (line.startsWith("## "))
                            return (
                              <h2
                                key={i}
                                className="mb-3 mt-6 text-lg font-bold text-gray-800 dark:text-slate-200"
                              >
                                {line.slice(3)}
                              </h2>
                            );
                          if (line.startsWith("- **"))
                            return (
                              <p
                                key={i}
                                className="ml-4 text-gray-700 dark:text-slate-300"
                              >
                                {line}
                              </p>
                            );
                          if (line.startsWith("1.") || line.startsWith("2.") || line.startsWith("3."))
                            return (
                              <p
                                key={i}
                                className="ml-4 text-gray-700 dark:text-slate-300"
                              >
                                {line}
                              </p>
                            );
                          if (line.startsWith("**"))
                            return (
                              <p
                                key={i}
                                className="mt-2 font-bold text-primary-700 dark:text-primary-400"
                              >
                                {line.replace(/\*\*/g, "")}
                              </p>
                            );
                          if (line.trim() === "") return <br key={i} />;
                          return (
                            <p
                              key={i}
                              className="text-gray-700 dark:text-slate-300"
                            >
                              {line}
                            </p>
                          );
                        })}
                      </div>

                      {/* Actions */}
                      {!isGenerating && (
                        <div className="mt-6 flex gap-3 border-t border-gray-100 pt-4 dark:border-slate-700">
                          <button className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700">
                            PDFダウンロード
                          </button>
                          <button className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700">
                            Excelダウンロード
                          </button>
                          <button
                            onClick={() => {
                              setReportText("");
                              handleGenerateReport();
                            }}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                          >
                            再生成
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
