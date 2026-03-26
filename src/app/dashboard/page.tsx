"use client";

import React from "react";
import SearchBar, { CompanySuggestion } from "@/components/ui/SearchBar";
import StatsCard from "@/components/ui/StatsCard";
import CompanyCard from "@/components/ui/CompanyCard";
import Card, { CardHeader, CardTitle } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

/* ------------------------------------------------------------------ */
/*  ダッシュボード トップ                                                */
/* ------------------------------------------------------------------ */

/* --- Mock Data --- */

const RECENT_ANALYSES = [
  {
    id: "1",
    name: "トヨタ自動車",
    ticker: "7203",
    industry: "自動車",
    date: "2026-03-07",
    marketCap: "42.3兆円",
    per: 10.2,
    roe: 12.5,
  },
  {
    id: "2",
    name: "ソニーグループ",
    ticker: "6758",
    industry: "電気機器",
    date: "2026-03-06",
    marketCap: "16.8兆円",
    per: 15.8,
    roe: 18.3,
  },
  {
    id: "3",
    name: "キーエンス",
    ticker: "6861",
    industry: "電気機器",
    date: "2026-03-05",
    marketCap: "15.2兆円",
    per: 38.5,
    roe: 22.1,
  },
];

const WATCHLIST = [
  { id: "w1", name: "任天堂", ticker: "7974", industry: "その他製品", marketCap: "9.8兆円", per: 22.4, roe: 19.7 },
  { id: "w2", name: "信越化学工業", ticker: "4063", industry: "化学", marketCap: "8.5兆円", per: 18.9, roe: 15.2 },
  { id: "w3", name: "日立製作所", ticker: "6501", industry: "電気機器", marketCap: "10.1兆円", per: 16.3, roe: 14.8 },
];

const MARKET_OVERVIEW = [
  { label: "日経平均", value: "39,284.50", change: 1.2 },
  { label: "TOPIX", value: "2,715.32", change: 0.8 },
  { label: "マザーズ", value: "752.18", change: -0.5 },
  { label: "USD/JPY", value: "148.32", change: 0.3 },
];

export default function DashboardPage() {
  const handleCompanySelect = (company: CompanySuggestion) => {
    // TODO: navigate to analysis page
    console.log("Selected company:", company);
  };

  return (
    <div className="space-y-8 fade-in">
      {/* ============================================================ */}
      {/*  Greeting & Search                                           */}
      {/* ============================================================ */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
          ダッシュボード
        </h1>
        <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">
          企業を検索して分析を始めましょう
        </p>

        <SearchBar onSelect={handleCompanySelect} className="max-w-2xl" />
      </div>

      {/* ============================================================ */}
      {/*  Stats                                                       */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
          title="今月の分析回数"
          value="42"
          subtitle="上限: 100回 (Pro)"
          change={12.5}
        />
        <StatsCard
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          }
          title="ウォッチリスト"
          value="12社"
          change={3.2}
        />
        <StatsCard
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
          title="生成レポート"
          value="8件"
          subtitle="今月"
          change={-2.1}
        />
        <StatsCard
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          title="平均分析時間"
          value="4.2秒"
          change={-15.3}
        />
      </div>

      {/* ============================================================ */}
      {/*  Main grid                                                   */}
      {/* ============================================================ */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* --- Recent Analyses (2 cols) --- */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>最近の分析</CardTitle>
              <Button variant="ghost" size="sm">
                すべて表示
              </Button>
            </CardHeader>

            <div className="overflow-x-auto -mx-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-slate-700">
                    <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      企業名
                    </th>
                    <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      業種
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      時価総額
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      PER
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      ROE
                    </th>
                    <th className="text-right px-6 py-3 text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-slate-500">
                      分析日
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-800">
                  {RECENT_ANALYSES.map((a) => (
                    <tr
                      key={a.id}
                      className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-100 to-cyan-100 dark:from-indigo-500/20 dark:to-cyan-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs flex-shrink-0">
                            {a.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-slate-100">
                              {a.name}
                            </p>
                            <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
                              {a.ticker}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-slate-400">
                        {a.industry}
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-gray-900 dark:text-slate-100">
                        {a.marketCap}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-900 dark:text-slate-100">
                        {a.per.toFixed(1)}倍
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span
                          className={
                            a.roe >= 10
                              ? "text-emerald-600 dark:text-emerald-400 font-medium"
                              : "text-gray-900 dark:text-slate-100"
                          }
                        >
                          {a.roe.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-400 dark:text-slate-500 text-xs">
                        {a.date}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* --- Watchlist --- */}
          <Card>
            <CardHeader>
              <CardTitle>ウォッチリスト</CardTitle>
              <Button variant="ghost" size="sm">
                編集
              </Button>
            </CardHeader>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {WATCHLIST.map((company) => (
                <CompanyCard
                  key={company.id}
                  name={company.name}
                  ticker={company.ticker}
                  industry={company.industry}
                  marketCap={company.marketCap}
                  per={company.per}
                  roe={company.roe}
                  onAnalyze={() =>
                    console.log("Analyze:", company.name)
                  }
                />
              ))}
            </div>
          </Card>
        </div>

        {/* --- Right column (1 col) --- */}
        <div className="space-y-6">
          {/* Usage */}
          <Card>
            <CardHeader>
              <CardTitle>利用状況</CardTitle>
            </CardHeader>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-500 dark:text-slate-400">
                    分析回数
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-slate-100">
                    42 / 100
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full transition-all duration-700"
                    style={{ width: "42%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-500 dark:text-slate-400">
                    レポート生成
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-slate-100">
                    8 / 20
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-700"
                    style={{ width: "40%" }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-500 dark:text-slate-400">
                    API呼び出し
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-slate-100">
                    1,234 / 5,000
                  </span>
                </div>
                <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full transition-all duration-700"
                    style={{ width: "24.7%" }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-700">
              <Button variant="outline" size="sm" className="w-full">
                プランをアップグレード
              </Button>
            </div>
          </Card>

          {/* Market Overview */}
          <Card>
            <CardHeader>
              <CardTitle>市場概況</CardTitle>
            </CardHeader>

            <div className="space-y-3">
              {MARKET_OVERVIEW.map((item) => {
                const isPositive = item.change >= 0;
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-between py-2 border-b border-gray-50 dark:border-slate-800 last:border-0"
                  >
                    <span className="text-sm text-gray-600 dark:text-slate-400">
                      {item.label}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-gray-900 dark:text-slate-100 font-mono">
                        {item.value}
                      </span>
                      <span
                        className={`
                          inline-flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded
                          ${
                            isPositive
                              ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10"
                              : "text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-500/10"
                          }
                        `}
                      >
                        {isPositive ? "+" : ""}
                        {item.change.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 text-xs text-gray-400 dark:text-slate-500 text-right">
              最終更新: 15:00 JST
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
