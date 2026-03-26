"use client";

import React from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

/* ------------------------------------------------------------------ */
/*  ランディングページ                                                  */
/* ------------------------------------------------------------------ */

const FEATURES = [
  {
    title: "財務分析",
    description:
      "売上高、営業利益、キャッシュフローなど主要な財務指標をAIが自動で分析。トレンドや異常値を瞬時に検出します。",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    gradient: "from-indigo-500 to-blue-500",
  },
  {
    title: "競合比較",
    description:
      "同業他社との比較分析を自動生成。市場シェア、成長率、収益性をビジュアルで比較し、ポジショニングを把握。",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
      </svg>
    ),
    gradient: "from-cyan-500 to-teal-500",
  },
  {
    title: "AIレポート",
    description:
      "GPT-4oを活用した包括的な企業レポートを自動生成。SWOT分析、将来予測、投資判断のサマリーを数秒で出力。",
    icon: (
      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    gradient: "from-purple-500 to-pink-500",
  },
];

const PLANS = [
  {
    name: "Free",
    price: "0",
    period: "月",
    description: "個人の調査に",
    features: [
      "月5回の企業分析",
      "基本財務データ",
      "PDF出力",
    ],
    cta: "無料で始める",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "2,980",
    period: "月",
    description: "本格的な分析に",
    features: [
      "月100回の企業分析",
      "詳細財務データ",
      "競合比較（5社まで）",
      "AIレポート生成",
      "Excel出力",
      "優先サポート",
    ],
    cta: "Proを始める",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "要問合せ",
    period: "",
    description: "チーム・法人向け",
    features: [
      "無制限の企業分析",
      "API アクセス",
      "カスタムレポート",
      "チーム共有",
      "SLA保証",
      "専任サポート",
    ],
    cta: "お問い合わせ",
    highlighted: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* ============================================================ */}
        {/*  Hero                                                        */}
        {/* ============================================================ */}
        <section className="relative overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 -z-10">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-3xl" />
            <div className="absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-cyan-500/10 dark:bg-cyan-500/5 blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28 sm:pt-28 sm:pb-36">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-sm text-indigo-700 dark:text-indigo-400 font-medium mb-8 fade-in">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                </span>
                AI搭載の企業分析ツール
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 dark:text-white leading-tight mb-6 fade-in-up">
                企業分析をAIで、
                <br />
                <span className="gradient-text">瞬時に。</span>
              </h1>

              <p className="text-lg sm:text-xl text-gray-600 dark:text-slate-400 leading-relaxed mb-10 fade-in-up" style={{ animationDelay: "0.1s" }}>
                財務データの収集・分析・レポート生成をAIが自動化。
                <br className="hidden sm:block" />
                プロフェッショナルな企業分析を、誰でも簡単に。
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 fade-in-up" style={{ animationDelay: "0.2s" }}>
                <Link href="/dashboard">
                  <Button size="lg" leftIcon={
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  }>
                    無料で始める
                  </Button>
                </Link>
                <Link href="/#features">
                  <Button variant="ghost" size="lg">
                    機能を見る
                  </Button>
                </Link>
              </div>
            </div>

            {/* Hero visual — Dashboard mockup */}
            <div className="mt-16 sm:mt-20 max-w-5xl mx-auto fade-in-up" style={{ animationDelay: "0.3s" }}>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/20 border border-gray-200 dark:border-slate-700">
                <div className="bg-gray-100 dark:bg-slate-800 px-4 py-3 flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-400" />
                    <div className="w-3 h-3 rounded-full bg-yellow-400" />
                    <div className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="bg-white dark:bg-slate-700 rounded-lg px-4 py-1 text-xs text-gray-500 dark:text-slate-400">
                      app.corplens.jp/dashboard
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-cyan-500 h-64 sm:h-80 lg:h-96 flex items-center justify-center">
                  <div className="text-center text-white/80">
                    <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p className="text-sm font-medium">ダッシュボードプレビュー</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/*  Features                                                    */}
        {/* ============================================================ */}
        <section id="features" className="py-24 bg-white dark:bg-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-4">
                主な機能
              </h2>
              <p className="text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
                企業分析に必要なすべてを、ひとつのプラットフォームで。
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {FEATURES.map((feature, i) => (
                <Card
                  key={feature.title}
                  hover
                  className="relative overflow-hidden group"
                >
                  {/* Gradient accent */}
                  <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${feature.gradient}`} />

                  <div
                    className={`
                      inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5
                      bg-gradient-to-br ${feature.gradient} text-white
                      shadow-lg shadow-indigo-500/20
                      group-hover:scale-110 transition-transform duration-300
                    `}
                  >
                    {feature.icon}
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/*  Pricing                                                     */}
        {/* ============================================================ */}
        <section id="pricing" className="py-24 bg-gray-50 dark:bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white mb-4">
                料金プラン
              </h2>
              <p className="text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
                あなたのニーズに合ったプランをお選びください。
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {PLANS.map((plan) => (
                <div
                  key={plan.name}
                  className={`
                    relative rounded-2xl p-8 transition-all duration-300
                    ${
                      plan.highlighted
                        ? "bg-white dark:bg-slate-800 border-2 border-indigo-500 shadow-xl shadow-indigo-500/10 scale-105"
                        : "bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700"
                    }
                  `}
                >
                  {plan.highlighted && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <span className="gradient-bg text-white text-xs font-bold px-4 py-1.5 rounded-full">
                        おすすめ
                      </span>
                    </div>
                  )}

                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                    {plan.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400 mb-6">
                    {plan.description}
                  </p>

                  <div className="flex items-baseline gap-1 mb-8">
                    {plan.price !== "要問合せ" && (
                      <span className="text-sm text-gray-500 dark:text-slate-400">
                        &yen;
                      </span>
                    )}
                    <span className="text-4xl font-black text-gray-900 dark:text-white">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-sm text-gray-500 dark:text-slate-400">
                        /{plan.period}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((f) => (
                      <li
                        key={f}
                        className="flex items-center gap-2 text-sm text-gray-600 dark:text-slate-300"
                      >
                        <svg className="w-4 h-4 text-indigo-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {f}
                      </li>
                    ))}
                  </ul>

                  <Button
                    variant={plan.highlighted ? "primary" : "outline"}
                    className="w-full"
                  >
                    {plan.cta}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/*  CTA                                                         */}
        {/* ============================================================ */}
        <section className="py-24 bg-white dark:bg-slate-900">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="relative rounded-3xl overflow-hidden px-8 py-16 sm:px-16 sm:py-20">
              {/* Gradient BG */}
              <div className="absolute inset-0 gradient-bg opacity-90" />
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiLz48L3N2Zz4=')] opacity-50" />

              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                  今すぐ企業分析を始めよう
                </h2>
                <p className="text-white/80 mb-8 max-w-xl mx-auto">
                  無料プランで基本機能をお試しください。クレジットカード不要で、すぐに始められます。
                </p>
                <Link href="/dashboard">
                  <Button
                    variant="ghost"
                    size="lg"
                    className="!bg-white !text-indigo-600 hover:!bg-gray-100 shadow-xl"
                  >
                    無料で始める
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
