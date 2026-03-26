"use client";

import React, { useState, useEffect, useCallback } from "react";

// ============================
// Types
// ============================
type PlanType = "FREE" | "BASIC" | "PRO";

interface PastReport {
  id: string;
  generatedAt: string;
  title: string;
  summary: string;
}

// ============================
// Mock data
// ============================
const MOCK_PAST_REPORTS: PastReport[] = [
  {
    id: "rpt-001",
    generatedAt: "2026-03-01T10:30:00Z",
    title: "トヨタ自動車 包括分析レポート（2026年3月版）",
    summary:
      "収益性・成長性ともに高水準。EV戦略の遅れがリスク要因だが、全固体電池の開発進捗により中長期的な成長期待は維持。",
  },
  {
    id: "rpt-002",
    generatedAt: "2026-02-01T14:15:00Z",
    title: "トヨタ自動車 四半期決算分析（2025年Q3）",
    summary:
      "第3四半期決算は市場予想を上回る増収増益。円安効果と北米市場の好調が寄与。通期業績予想を上方修正。",
  },
  {
    id: "rpt-003",
    generatedAt: "2026-01-15T09:00:00Z",
    title: "トヨタ自動車 年間投資分析レポート（2025年総括）",
    summary:
      "2025年は過去最高益を記録。ハイブリッド車の需要が想定以上に堅調。2026年の注目点はBEV新モデルの投入と全固体電池量産化。",
  },
];

const FULL_REPORT = `# トヨタ自動車（7203）投資分析レポート

## エグゼクティブサマリー

トヨタ自動車は世界最大級の自動車メーカーとして、安定した収益基盤と強固な財務体質を維持しています。2024年度は過去最高益を更新し、ハイブリッド車市場での圧倒的シェアを背景に、売上高46,300百万ドル（前年比+2.7%）、営業利益率12.5%を達成しました。

## 1. 財務分析

### 収益性
- **売上高**: 46,300百万ドル（前年比+2.7%）
- **営業利益**: 5,800百万ドル（前年比+8.3%）
- **営業利益率**: 12.5%（前年11.9%から改善）
- **純利益**: 5,200百万ドル（前年比+5.2%）
- **ROE**: 15.8%（同業他社平均10.5%を大幅に上回る）

### 安全性
- **自己資本比率**: 37.5%（安定水準）
- **D/Eレシオ**: 2.00倍（金融事業を除くと0.5倍と極めて健全）
- **流動比率**: 118%（短期的な支払能力に問題なし）
- **インタレストカバレッジレシオ**: 12.3倍（十分な利払い能力）

### 成長性
- **売上高CAGR（5年）**: +7.2%
- **営業利益CAGR（5年）**: +13.5%
- **研究開発費**: 売上高比4.2%（業界平均3.8%を上回る積極投資）

## 2. 市場環境分析

### マクロ環境
世界の自動車市場は2025年に約8,500万台の販売台数を記録。電動車の浸透率は約25%まで上昇しているが、ハイブリッド車の需要が予想以上に根強い。

### 競合環境
- **テスラ**: BEV市場のリーダーだが、価格競争の激化で利益率低下
- **BYD**: 中国市場でシェア拡大、海外展開も加速
- **本田技研**: 経営統合の可能性が報道され注目度上昇
- **日産自動車**: 収益改善が課題、構造改革を推進中

## 3. SWOT分析

### 強み
1. 世界トップクラスの販売台数とブランド力
2. ハイブリッド技術での圧倒的優位性
3. トヨタ生産方式（TPS）による高い生産効率
4. 豊富なキャッシュフローと強固な財務基盤

### 弱み
1. BEV（バッテリーEV）対応が競合比で遅れ気味
2. ソフトウェア・コネクテッド分野での人材不足
3. 日本市場依存度が高い

### 機会
1. 全固体電池の量産化による競争優位の確立
2. モビリティサービス（MaaS）への展開
3. 新興国市場での需要拡大
4. 水素エネルギー関連の成長ポテンシャル

### 脅威
1. テスラ・中国BYDなどEV専業メーカーの台頭
2. 各国のEV規制強化
3. 半導体不足・サプライチェーンリスク
4. 為替リスク（円高による収益圧迫）

## 4. バリュエーション分析

| 指標 | トヨタ | 業界平均 | 判定 |
|------|--------|----------|------|
| PER | 10.2倍 | 12.5倍 | 割安 |
| PBR | 1.15倍 | 1.35倍 | 割安 |
| EV/EBITDA | 6.8倍 | 8.2倍 | 割安 |
| 配当利回り | 2.8% | 2.1% | 優位 |

現在のバリュエーションは、同業他社比較および過去5年平均と比較して割安水準にあります。

## 5. 投資判断

### 総合評価: 買い推奨

**目標株価: ¥3,200**（現在値: ¥2,845、上昇余地: +12.5%）

### 根拠
1. 財務体質の健全性と安定した配当（利回り2.8%）
2. ハイブリッド車需要の継続的な拡大
3. 全固体電池の量産化による中長期的な競争優位
4. 割安なバリュエーション水準

### リスク要因
1. EV市場でのシェア獲得の遅れ
2. 為替（円高）リスク
3. 地政学リスクによるサプライチェーン混乱

---

*本レポートはAIによる分析であり、投資助言を目的としたものではありません。投資判断は自己責任でお願いいたします。*

*生成日時: 2026年3月8日*`;

// ============================
// Helpers
// ============================
function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderMarkdown(text: string): React.ReactNode[] {
  return text.split("\n").map((line, i) => {
    // H1
    if (line.startsWith("# ")) {
      return (
        <h1
          key={i}
          className="mb-4 mt-6 text-2xl font-bold text-gray-900 first:mt-0 dark:text-slate-100"
        >
          {line.slice(2)}
        </h1>
      );
    }
    // H2
    if (line.startsWith("## ")) {
      return (
        <h2
          key={i}
          className="mb-3 mt-8 border-b border-gray-200 pb-2 text-xl font-bold text-gray-800 dark:border-slate-700 dark:text-slate-200"
        >
          {line.slice(3)}
        </h2>
      );
    }
    // H3
    if (line.startsWith("### ")) {
      return (
        <h3
          key={i}
          className="mb-2 mt-5 text-lg font-bold text-gray-800 dark:text-slate-200"
        >
          {line.slice(4)}
        </h3>
      );
    }
    // Table header
    if (line.startsWith("| 指標")) {
      return (
        <div key={i} className="my-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-gray-300 dark:border-slate-600">
                {line
                  .split("|")
                  .filter(Boolean)
                  .map((cell, ci) => (
                    <th
                      key={ci}
                      className="px-4 py-2 text-left font-bold text-gray-700 dark:text-slate-300"
                    >
                      {cell.trim()}
                    </th>
                  ))}
              </tr>
            </thead>
          </table>
        </div>
      );
    }
    // Table separator
    if (line.startsWith("|---")) return null;
    // Table data row
    if (line.startsWith("| ") && !line.startsWith("| 指標")) {
      return (
        <div key={i} className="overflow-x-auto">
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b border-gray-100 dark:border-slate-700">
                {line
                  .split("|")
                  .filter(Boolean)
                  .map((cell, ci) => (
                    <td
                      key={ci}
                      className="px-4 py-2 text-gray-700 dark:text-slate-300"
                    >
                      {cell.trim()}
                    </td>
                  ))}
              </tr>
            </tbody>
          </table>
        </div>
      );
    }
    // Bold line
    if (line.startsWith("**") && line.endsWith("**")) {
      return (
        <p
          key={i}
          className="my-2 font-bold text-primary-700 dark:text-primary-400"
        >
          {line.replace(/\*\*/g, "")}
        </p>
      );
    }
    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      return (
        <p key={i} className="ml-6 my-1 text-gray-700 dark:text-slate-300">
          {line}
        </p>
      );
    }
    // Unordered list with bold
    if (line.startsWith("- **")) {
      const match = line.match(/^- \*\*(.+?)\*\*:?\s*(.*)/);
      if (match) {
        return (
          <p key={i} className="ml-4 my-1 text-gray-700 dark:text-slate-300">
            <span className="font-bold">{match[1]}</span>
            {match[2] ? `: ${match[2]}` : ""}
          </p>
        );
      }
    }
    // Unordered list
    if (line.startsWith("- ")) {
      return (
        <p key={i} className="ml-4 my-1 text-gray-700 dark:text-slate-300">
          {line}
        </p>
      );
    }
    // Italic/note line
    if (line.startsWith("*") && line.endsWith("*")) {
      return (
        <p
          key={i}
          className="my-1 text-xs italic text-gray-500 dark:text-slate-500"
        >
          {line.replace(/\*/g, "")}
        </p>
      );
    }
    // Horizontal rule
    if (line.startsWith("---")) {
      return (
        <hr
          key={i}
          className="my-6 border-gray-200 dark:border-slate-700"
        />
      );
    }
    // Empty line
    if (line.trim() === "") return <div key={i} className="h-3" />;
    // Default paragraph
    return (
      <p key={i} className="my-1 leading-relaxed text-gray-700 dark:text-slate-300">
        {line}
      </p>
    );
  });
}

// ============================
// Page Component
// ============================
export default function ReportPage({
  params,
}: {
  params: { ticker: string };
}) {
  const [userPlan] = useState<PlanType>("PRO"); // Simulated
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [reportText, setReportText] = useState("");
  const [selectedPastReport, setSelectedPastReport] = useState<string | null>(
    null
  );
  const [pastReports] = useState<PastReport[]>(MOCK_PAST_REPORTS);

  const handleGenerate = useCallback(() => {
    if (userPlan !== "PRO") return;

    setIsGenerating(true);
    setProgress(0);
    setReportText("");

    // Simulate progress stages
    const stages = [
      { at: 5, label: "企業データを取得中..." },
      { at: 20, label: "財務データを分析中..." },
      { at: 40, label: "競合比較を実行中..." },
      { at: 60, label: "市場環境を分析中..." },
      { at: 80, label: "レポートを生成中..." },
      { at: 95, label: "最終調整中..." },
    ];

    let currentStage = 0;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 1;
        if (
          currentStage < stages.length &&
          next >= stages[currentStage].at
        ) {
          currentStage++;
        }
        if (next >= 100) {
          clearInterval(interval);
          setIsGenerating(false);
          setReportText(FULL_REPORT);
          return 100;
        }
        return next;
      });
    }, 50);
  }, [userPlan]);

  const currentStageLabel = useMemo(() => {
    const stages = [
      { at: 0, label: "準備中..." },
      { at: 5, label: "企業データを取得中..." },
      { at: 20, label: "財務データを分析中..." },
      { at: 40, label: "競合比較を実行中..." },
      { at: 60, label: "市場環境を分析中..." },
      { at: 80, label: "レポートを生成中..." },
      { at: 95, label: "最終調整中..." },
    ];
    for (let i = stages.length - 1; i >= 0; i--) {
      if (progress >= stages[i].at) return stages[i].label;
    }
    return "準備中...";
  }, [progress]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        {/* ========== Header ========== */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
            <a
              href={`/analysis/${params.ticker}`}
              className="hover:text-primary-600 dark:hover:text-primary-400"
            >
              {params.ticker}
            </a>
            <span>/</span>
            <span>AIレポート</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-gray-900 dark:text-slate-100">
            AI分析レポート
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
            AIが財務データ・市場環境・競合情報を包括的に分析し、投資判断に役立つレポートを生成します
          </p>
        </div>

        {/* ========== Plan Gate ========== */}
        {userPlan !== "PRO" && (
          <div className="mb-6 flex flex-col items-center gap-4 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-12 text-center dark:border-amber-700 dark:bg-amber-900/20">
            <div className="text-5xl">&#128274;</div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
              PROプランが必要です
            </h3>
            <p className="max-w-md text-sm text-gray-600 dark:text-slate-400">
              AI分析レポート機能はPROプラン（月額¥2,980）でご利用いただけます。
              包括的な企業分析、投資判断サポート、PDF/Excelダウンロードが可能になります。
            </p>
            <a
              href="/pricing"
              className="rounded-lg bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700"
            >
              プランをアップグレード
            </a>
          </div>
        )}

        {userPlan === "PRO" && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* ========== Left: Report Area ========== */}
            <div className="lg:col-span-2">
              {/* Generate Button / Progress / Report */}
              {!reportText && !isGenerating && (
                <div className="flex flex-col items-center gap-4 rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-800">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-50 text-4xl dark:bg-primary-900/20">
                    &#129302;
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100">
                    新規レポートを生成
                  </h3>
                  <p className="max-w-md text-sm text-gray-500 dark:text-slate-400">
                    証券コード {params.ticker} の企業データを基に、AIが包括的な分析レポートを生成します。
                    生成には約30秒〜1分かかります。
                  </p>
                  <button
                    onClick={handleGenerate}
                    className="mt-2 rounded-lg bg-primary-600 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-500/25 transition hover:bg-primary-700 active:scale-95"
                  >
                    レポートを生成する
                  </button>
                </div>
              )}

              {/* Progress */}
              {isGenerating && (
                <div className="rounded-xl border border-gray-200 bg-white p-8 dark:border-slate-700 dark:bg-slate-800">
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600 dark:border-slate-600 dark:border-t-primary-400" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
                      レポートを生成中
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      {currentStageLabel}
                    </p>

                    {/* Progress bar */}
                    <div className="w-full max-w-md">
                      <div className="mb-2 flex justify-between text-xs text-gray-500 dark:text-slate-400">
                        <span>{currentStageLabel}</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-300 ease-out"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Stage indicators */}
                    <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs sm:grid-cols-6">
                      {[
                        "データ取得",
                        "財務分析",
                        "競合比較",
                        "市場分析",
                        "レポート生成",
                        "最終調整",
                      ].map((stage, idx) => {
                        const thresholds = [5, 20, 40, 60, 80, 95];
                        const isComplete = progress >= thresholds[idx];
                        const isActive =
                          !isComplete &&
                          (idx === 0 || progress >= thresholds[idx - 1]);

                        return (
                          <div
                            key={stage}
                            className={`rounded-lg p-2 ${
                              isComplete
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400"
                                : isActive
                                  ? "bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400"
                                  : "bg-gray-50 text-gray-400 dark:bg-slate-800 dark:text-slate-600"
                            }`}
                          >
                            <div className="text-lg">
                              {isComplete ? "&#10003;" : isActive ? "&#9881;" : "&#9675;"}
                            </div>
                            <div className="mt-1 font-medium">{stage}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Report Content */}
              {reportText && !isGenerating && (
                <div className="rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                  {/* Report header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-4 dark:border-slate-700">
                    <div>
                      <h2 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                        生成済みレポート
                      </h2>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        生成日時: {new Date().toLocaleDateString("ja-JP")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-700">
                        <span>&#128196;</span> PDF
                      </button>
                      <button className="flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 dark:hover:bg-emerald-900/40">
                        <span>&#128202;</span> Excel
                      </button>
                      <button
                        onClick={() => {
                          setReportText("");
                          handleGenerate();
                        }}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                      >
                        再生成
                      </button>
                    </div>
                  </div>

                  {/* Report body */}
                  <div className="p-6 leading-relaxed">
                    {renderMarkdown(reportText)}
                  </div>
                </div>
              )}
            </div>

            {/* ========== Right: Past Reports ========== */}
            <div className="lg:col-span-1">
              <div className="sticky top-6 rounded-xl border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                <div className="border-b border-gray-200 p-4 dark:border-slate-700">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-slate-100">
                    過去のレポート
                  </h3>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-slate-700">
                  {pastReports.map((report) => (
                    <button
                      key={report.id}
                      onClick={() => {
                        setSelectedPastReport(report.id);
                        setReportText(FULL_REPORT);
                        setIsGenerating(false);
                        setProgress(100);
                      }}
                      className={`w-full p-4 text-left transition hover:bg-gray-50 dark:hover:bg-slate-700/50 ${
                        selectedPastReport === report.id
                          ? "bg-primary-50 dark:bg-primary-900/10"
                          : ""
                      }`}
                    >
                      <div className="text-xs text-gray-500 dark:text-slate-400">
                        {formatDate(report.generatedAt)}
                      </div>
                      <h4 className="mt-1 text-sm font-semibold text-gray-900 dark:text-slate-100">
                        {report.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs text-gray-600 dark:text-slate-400">
                        {report.summary}
                      </p>
                    </button>
                  ))}
                </div>

                {pastReports.length === 0 && (
                  <div className="p-8 text-center text-sm text-gray-400 dark:text-slate-500">
                    過去のレポートはありません
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
