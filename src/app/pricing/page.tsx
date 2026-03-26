"use client";

import React, { useState } from "react";

// ============================
// Types
// ============================
type PlanId = "free" | "basic" | "pro";
type BillingCycle = "monthly" | "yearly";

interface PlanFeature {
  label: string;
  free: boolean | string;
  basic: boolean | string;
  pro: boolean | string;
}

// ============================
// Data
// ============================
const PLANS: {
  id: PlanId;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  description: string;
  highlight: boolean;
  badge?: string;
  features: string[];
}[] = [
  {
    id: "free",
    name: "FREE",
    priceMonthly: 0,
    priceYearly: 0,
    description: "まずは試してみたい方に",
    highlight: false,
    features: [
      "月3社まで分析",
      "基本指標の表示",
      "株価チャート",
      "企業概要の閲覧",
    ],
  },
  {
    id: "basic",
    name: "BASIC",
    priceMonthly: 980,
    priceYearly: 9800,
    description: "個人投資家におすすめ",
    highlight: true,
    badge: "人気",
    features: [
      "月20社まで分析",
      "詳細な財務分析",
      "競合比較機能",
      "財務健全性スコア",
      "ニュース＋センチメント分析",
      "財務データのエクスポート",
    ],
  },
  {
    id: "pro",
    name: "PRO",
    priceMonthly: 2980,
    priceYearly: 29800,
    description: "プロフェッショナル向け",
    highlight: false,
    badge: "最上位",
    features: [
      "無制限の企業分析",
      "AI分析レポート生成",
      "SWOT分析",
      "バリュエーション分析",
      "PDF/Excelレポート出力",
      "ポジショニングマップ",
      "APIアクセス",
      "優先サポート",
    ],
  },
];

const FEATURE_MATRIX: PlanFeature[] = [
  { label: "月間分析企業数", free: "3社", basic: "20社", pro: "無制限" },
  { label: "企業概要", free: true, basic: true, pro: true },
  { label: "株価チャート", free: true, basic: true, pro: true },
  { label: "基本指標（PER, PBR等）", free: true, basic: true, pro: true },
  { label: "詳細な財務分析", free: false, basic: true, pro: true },
  { label: "売上・利益推移グラフ", free: false, basic: true, pro: true },
  { label: "財務健全性スコア", free: false, basic: true, pro: true },
  { label: "競合比較機能", free: false, basic: true, pro: true },
  { label: "ニュースフィード", free: false, basic: true, pro: true },
  { label: "センチメント分析", free: false, basic: true, pro: true },
  { label: "財務データテーブル", free: false, basic: true, pro: true },
  { label: "レーダーチャート", free: false, basic: true, pro: true },
  { label: "AI分析レポート", free: false, basic: false, pro: true },
  { label: "SWOT分析", free: false, basic: false, pro: true },
  { label: "バリュエーション分析", free: false, basic: false, pro: true },
  { label: "ポジショニングマップ", free: false, basic: false, pro: true },
  { label: "PDF/Excelエクスポート", free: false, basic: false, pro: true },
  { label: "APIアクセス", free: false, basic: false, pro: true },
  { label: "優先サポート", free: false, basic: false, pro: true },
];

// ============================
// Page Component
// ============================
export default function PricingPage() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [isLoading, setIsLoading] = useState<PlanId | null>(null);

  const handleCheckout = async (planId: PlanId) => {
    if (planId === "free") {
      // Navigate to signup
      window.location.href = "/auth/signup";
      return;
    }

    setIsLoading(planId);

    try {
      // Call Stripe checkout API
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          billingCycle: billing,
        }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      // Handle error
      console.error("チェックアウトエラー");
    } finally {
      setIsLoading(null);
    }
  };

  const getPrice = (plan: (typeof PLANS)[number]) => {
    return billing === "monthly" ? plan.priceMonthly : plan.priceYearly;
  };

  const getMonthlyEquivalent = (plan: (typeof PLANS)[number]) => {
    if (billing === "yearly" && plan.priceYearly > 0) {
      return Math.round(plan.priceYearly / 12);
    }
    return plan.priceMonthly;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      {/* ========== Hero ========== */}
      <div className="bg-white dark:bg-slate-800">
        <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100 sm:text-4xl">
            シンプルで透明な料金プラン
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500 dark:text-slate-400">
            あなたの投資スタイルに合わせて最適なプランをお選びください。
            いつでもアップグレード・ダウングレードが可能です。
          </p>

          {/* Billing Toggle */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <span
              className={`text-sm font-medium ${
                billing === "monthly"
                  ? "text-gray-900 dark:text-slate-100"
                  : "text-gray-500 dark:text-slate-400"
              }`}
            >
              月額払い
            </span>
            <button
              onClick={() =>
                setBilling((b) =>
                  b === "monthly" ? "yearly" : "monthly"
                )
              }
              className={`relative h-7 w-14 rounded-full transition-colors ${
                billing === "yearly"
                  ? "bg-primary-600"
                  : "bg-gray-300 dark:bg-slate-600"
              }`}
            >
              <span
                className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                  billing === "yearly"
                    ? "translate-x-7"
                    : "translate-x-0.5"
                }`}
              />
            </button>
            <span
              className={`text-sm font-medium ${
                billing === "yearly"
                  ? "text-gray-900 dark:text-slate-100"
                  : "text-gray-500 dark:text-slate-400"
              }`}
            >
              年額払い
              <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                2ヶ月分お得
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* ========== Plan Cards ========== */}
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const price = getPrice(plan);
            const monthlyEq = getMonthlyEquivalent(plan);

            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-2xl border bg-white p-8 shadow-sm transition-shadow hover:shadow-lg dark:bg-slate-800 ${
                  plan.highlight
                    ? "border-primary-500 ring-2 ring-primary-500/20 dark:border-primary-400 dark:ring-primary-400/20"
                    : "border-gray-200 dark:border-slate-700"
                }`}
              >
                {/* Badge */}
                {plan.badge && (
                  <span
                    className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-bold text-white ${
                      plan.highlight
                        ? "bg-primary-600"
                        : "bg-gray-700 dark:bg-slate-500"
                    }`}
                  >
                    {plan.badge}
                  </span>
                )}

                {/* Plan name */}
                <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                  {plan.description}
                </p>

                {/* Price */}
                <div className="mt-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-gray-900 dark:text-slate-100">
                      ¥{price === 0 ? "0" : price.toLocaleString("ja-JP")}
                    </span>
                    <span className="ml-1 text-sm text-gray-500 dark:text-slate-400">
                      {price === 0
                        ? ""
                        : billing === "monthly"
                          ? "/月"
                          : "/年"}
                    </span>
                  </div>
                  {billing === "yearly" && price > 0 && (
                    <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                      月額換算 ¥{monthlyEq.toLocaleString("ja-JP")}/月
                    </p>
                  )}
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => handleCheckout(plan.id)}
                  disabled={isLoading === plan.id}
                  className={`mt-6 w-full rounded-lg py-3 text-sm font-semibold transition active:scale-[0.98] ${
                    plan.highlight
                      ? "bg-primary-600 text-white shadow-lg shadow-primary-500/25 hover:bg-primary-700"
                      : plan.id === "free"
                        ? "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                        : "bg-gray-900 text-white hover:bg-gray-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                  }`}
                >
                  {isLoading === plan.id ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      処理中...
                    </span>
                  ) : plan.id === "free" ? (
                    "無料で始める"
                  ) : (
                    "今すぐ始める"
                  )}
                </button>

                {/* Features list */}
                <ul className="mt-8 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                        &#10003;
                      </span>
                      <span className="text-gray-700 dark:text-slate-300">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* ========== Feature Comparison Matrix ========== */}
        <div className="mt-16">
          <h2 className="mb-8 text-center text-2xl font-bold text-gray-900 dark:text-slate-100">
            機能比較
          </h2>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 dark:border-slate-700 dark:bg-slate-800/50">
                    <th className="px-6 py-4 text-left font-semibold text-gray-700 dark:text-slate-300">
                      機能
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-gray-700 dark:text-slate-300">
                      FREE
                      <div className="mt-0.5 text-xs font-normal text-gray-400 dark:text-slate-500">
                        ¥0
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-primary-600 dark:text-primary-400">
                      BASIC
                      <div className="mt-0.5 text-xs font-normal text-gray-400 dark:text-slate-500">
                        ¥980/月
                      </div>
                    </th>
                    <th className="px-6 py-4 text-center font-semibold text-gray-700 dark:text-slate-300">
                      PRO
                      <div className="mt-0.5 text-xs font-normal text-gray-400 dark:text-slate-500">
                        ¥2,980/月
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FEATURE_MATRIX.map((feature, idx) => (
                    <tr
                      key={feature.label}
                      className={`border-b border-gray-100 dark:border-slate-700/50 ${
                        idx % 2 === 0
                          ? ""
                          : "bg-gray-50/50 dark:bg-slate-800/30"
                      }`}
                    >
                      <td className="px-6 py-3 font-medium text-gray-700 dark:text-slate-300">
                        {feature.label}
                      </td>
                      {(["free", "basic", "pro"] as const).map((plan) => {
                        const val = feature[plan];
                        return (
                          <td
                            key={plan}
                            className="px-6 py-3 text-center"
                          >
                            {val === true ? (
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                                &#10003;
                              </span>
                            ) : val === false ? (
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-400 dark:bg-slate-700 dark:text-slate-500">
                                &mdash;
                              </span>
                            ) : (
                              <span className="font-semibold text-gray-900 dark:text-slate-100">
                                {val}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ========== FAQ ========== */}
        <div className="mx-auto mt-16 max-w-3xl">
          <h2 className="mb-8 text-center text-2xl font-bold text-gray-900 dark:text-slate-100">
            よくある質問
          </h2>
          <div className="space-y-4">
            {[
              {
                q: "プランの変更はいつでもできますか？",
                a: "はい、いつでもアップグレード・ダウングレードが可能です。アップグレードの場合は日割り計算で差額をお支払いいただき、ダウングレードの場合は次の更新日から適用されます。",
              },
              {
                q: "無料プランに制限はありますか？",
                a: "無料プランでは月3社までの分析が可能で、基本指標の表示と株価チャートをご利用いただけます。詳細な財務分析や競合比較機能はBASICプラン以上でご利用いただけます。",
              },
              {
                q: "AI分析レポートの精度はどの程度ですか？",
                a: "最新のAIモデルを使用しており、財務データや市場環境を包括的に分析します。ただし、AIの分析結果は参考情報であり、投資判断は自己責任でお願いいたします。",
              },
              {
                q: "解約はすぐにできますか？",
                a: "はい、いつでも即座に解約が可能です。解約後も現在の課金期間が終了するまではサービスをご利用いただけます。",
              },
              {
                q: "法人向けプランはありますか？",
                a: "現在準備中です。法人での導入をご検討の場合は、お問い合わせフォームよりご連絡ください。カスタムプランのご提案が可能です。",
              },
            ].map((faq) => (
              <details
                key={faq.q}
                className="group rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800"
              >
                <summary className="flex cursor-pointer items-center justify-between p-5 text-sm font-semibold text-gray-900 dark:text-slate-100">
                  {faq.q}
                  <span className="ml-2 text-gray-400 transition-transform group-open:rotate-180 dark:text-slate-500">
                    &#9660;
                  </span>
                </summary>
                <div className="border-t border-gray-100 px-5 py-4 text-sm leading-relaxed text-gray-600 dark:border-slate-700 dark:text-slate-400">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* ========== CTA ========== */}
        <div className="mt-16 rounded-2xl bg-gradient-to-r from-primary-600 to-accent-500 p-12 text-center">
          <h2 className="text-2xl font-bold text-white">
            今すぐ企業分析を始めましょう
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm text-white/80">
            無料プランでまずはお試しください。クレジットカード不要で、今すぐ分析を始められます。
          </p>
          <button
            onClick={() => handleCheckout("free")}
            className="mt-6 rounded-lg bg-white px-8 py-3 text-sm font-bold text-primary-700 shadow-lg transition hover:bg-gray-50 active:scale-95"
          >
            無料で始める
          </button>
        </div>
      </div>
    </div>
  );
}
