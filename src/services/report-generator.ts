/**
 * AI レポート生成サービス
 *
 * OpenAI GPT-4 を使用して、企業分析レポート (フルレポート / 簡易分析 / SWOT) を
 * プロのアナリスト品質で自動生成する。
 */

import OpenAI from "openai";
import type { FinancialData } from "./edinet";
import type { FinancialSummary, HealthGrade } from "./financial-calculator";
import type { CompanyFinancialInput, FinancialComparison } from "./competitive-analyzer";
import type { NewsDigest } from "./news-analyzer";
import type { StockInfo } from "./yahoo-finance";

// ---------------------------------------------------------------------------
// 型定義
// ---------------------------------------------------------------------------

/** 投資判断 */
export type InvestmentRating = "強気" | "やや強気" | "中立" | "やや弱気" | "弱気";

/** フルレポート */
export interface FullReport {
  /** レポートタイトル */
  title: string;
  /** 生成日 */
  generatedAt: Date;
  /** 対象企業名 */
  companyName: string;
  /** ティッカーシンボル */
  ticker: string;
  /** セクション */
  sections: {
    /** 1. エグゼクティブサマリー */
    executiveSummary: string;
    /** 2. 事業概要 */
    businessOverview: string;
    /** 3. 財務分析 */
    financialAnalysis: string;
    /** 4. 競合分析 */
    competitiveAnalysis: string;
    /** 5. SWOT 分析 */
    swotAnalysis: SWOTAnalysis;
    /** 6. 市場環境・ニュース分析 */
    marketEnvironment: string;
    /** 7. リスク要因 */
    riskFactors: string;
    /** 8. 投資判断 */
    investmentJudgment: {
      rating: InvestmentRating;
      rationale: string;
      /** 確信度 (1-5) */
      confidence: number;
    };
    /** 9. 目標株価レンジ */
    targetPriceRange: {
      low: number;
      base: number;
      high: number;
      currentPrice: number;
      upside: number;
      methodology: string;
    };
  };
  /** レポート全文 (Markdown) */
  fullMarkdown: string;
}

/** 簡易分析 (FREE プラン用) */
export interface QuickAnalysis {
  /** 企業名 */
  companyName: string;
  /** 生成日 */
  generatedAt: Date;
  /** 概要 (3-5 文) */
  summary: string;
  /** 主要指標のハイライト */
  keyMetrics: {
    label: string;
    value: string;
    evaluation: "good" | "neutral" | "caution";
  }[];
  /** 財務健全性グレード */
  healthGrade: HealthGrade;
  /** 簡易投資判断 */
  quickRating: InvestmentRating;
  /** 一言コメント */
  comment: string;
}

/** SWOT 分析 */
export interface SWOTAnalysis {
  /** 強み */
  strengths: string[];
  /** 弱み */
  weaknesses: string[];
  /** 機会 */
  opportunities: string[];
  /** 脅威 */
  threats: string[];
  /** SWOT 総合コメント */
  summary: string;
}

/** レポート生成に必要な入力データ */
export interface ReportInput {
  /** 対象企業のティッカー */
  ticker: string;
  /** 企業基本情報 (Yahoo Finance) */
  stockInfo: StockInfo;
  /** 当年度の財務データ */
  currentFinancials: FinancialData;
  /** 過年度の財務データ (オプション) */
  historicalFinancials?: FinancialData[];
  /** 財務サマリー */
  financialSummary: FinancialSummary;
  /** 競合企業との比較結果 (オプション) */
  competitorComparison?: FinancialComparison[];
  /** 競合企業リスト (オプション) */
  competitors?: CompanyFinancialInput[];
  /** ニュースダイジェスト (オプション) */
  newsDigest?: NewsDigest;
  /** 現在の株価 */
  currentPrice: number;
}

// ---------------------------------------------------------------------------
// 設定
// ---------------------------------------------------------------------------

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const AI_MODEL = "gpt-4o";

// ---------------------------------------------------------------------------
// エラークラス
// ---------------------------------------------------------------------------

/** レポート生成固有のエラー */
export class ReportGenerationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReportGenerationError";
  }
}

// ---------------------------------------------------------------------------
// フルレポート生成
// ---------------------------------------------------------------------------

/**
 * フルレポートを生成する
 *
 * OpenAI GPT-4 を使用して、以下の 9 セクションを含む
 * プロのアナリスト品質の企業分析レポートを生成する:
 *
 * 1. エグゼクティブサマリー
 * 2. 事業概要
 * 3. 財務分析（主要指標、推移、健全性）
 * 4. 競合分析（ポジショニング、強み弱み）
 * 5. SWOT分析
 * 6. 市場環境・ニュース分析
 * 7. リスク要因
 * 8. 投資判断（総合評価: 強気/中立/弱気）
 * 9. 目標株価レンジ
 *
 * @param input - レポート生成に必要な全入力データ
 * @returns フルレポート
 * @throws {ReportGenerationError} レポート生成失敗時
 *
 * @example
 * ```ts
 * const report = await generateFullReport({
 *   ticker: "7203.T",
 *   stockInfo,
 *   currentFinancials,
 *   historicalFinancials,
 *   financialSummary,
 *   competitorComparison,
 *   newsDigest,
 *   currentPrice: 2500,
 * });
 * console.log(report.fullMarkdown);
 * ```
 */
export async function generateFullReport(
  input: ReportInput
): Promise<FullReport> {
  try {
    // --- データの整形 ---
    const financialContext = buildFinancialContext(input);
    const competitorContext = buildCompetitorContext(input);
    const newsContext = buildNewsContext(input);

    // --- SWOT 分析を先に生成 ---
    const swot = await generateSWOT(
      input.stockInfo.longName || input.stockInfo.shortName,
      input.stockInfo,
      input.financialSummary,
      input.newsDigest
    );

    // --- メインレポート生成 ---
    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      temperature: 0.3,
      max_tokens: 8000,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `あなたは大手証券会社のシニアアナリストです。
企業分析レポートを作成してください。専門的かつ客観的な視点で、投資家が意思決定に使用できるクオリティのレポートを日本語で作成してください。

以下の JSON 形式で出力してください:
{
  "executiveSummary": "エグゼクティブサマリー (5-8文。結論・投資判断を先に述べ、根拠を簡潔に示す)",
  "businessOverview": "事業概要 (業態、主力事業、収益構造、市場でのポジション。Markdown形式)",
  "financialAnalysis": "財務分析 (主要指標の水準・推移・業界比較を含む詳細分析。Markdown形式)",
  "competitiveAnalysis": "競合分析 (競合他社との比較、ポジショニング、差別化要因。Markdown形式)",
  "marketEnvironment": "市場環境・ニュース分析 (マクロ環境、業界動向、直近のニュースフロー。Markdown形式)",
  "riskFactors": "リスク要因 (事業リスク、財務リスク、市場リスク、規制リスクなど箇条書き。Markdown形式)",
  "investmentJudgment": {
    "rating": "強気" | "やや強気" | "中立" | "やや弱気" | "弱気",
    "rationale": "投資判断の根拠 (3-5文)",
    "confidence": 1〜5の確信度
  },
  "targetPriceRange": {
    "low": 下限目標株価(数値),
    "base": 基準目標株価(数値),
    "high": 上限目標株価(数値),
    "methodology": "目標株価算出の方法論 (1-2文)"
  }
}

重要な注意:
- 数値は具体的に記載すること
- 根拠のない推測は避け、データに基づいた分析を行うこと
- リスク要因は過小評価しないこと
- 投資判断は慎重かつバランスの取れたものにすること`,
        },
        {
          role: "user",
          content: `以下のデータに基づいて、${input.stockInfo.longName || input.stockInfo.shortName} (${input.ticker}) の企業分析レポートを作成してください。

■ 企業基本情報
- 正式名称: ${input.stockInfo.longName}
- 業種: ${input.stockInfo.sector}
- 業界: ${input.stockInfo.industry}
- 従業員数: ${input.stockInfo.fullTimeEmployees?.toLocaleString() ?? "不明"}名
- 事業概要: ${input.stockInfo.longBusinessSummary}

■ 現在の株価情報
- 現在株価: ${input.currentPrice.toLocaleString()} 円
- 時価総額: ${input.stockInfo.marketCap ? (input.stockInfo.marketCap / 100_000_000).toLocaleString() + "億円" : "不明"}
- PER: ${input.stockInfo.trailingPE ?? "N/A"}
- PBR: ${input.stockInfo.priceToBook ?? "N/A"}
- 配当利回り: ${input.stockInfo.dividendYield ? input.stockInfo.dividendYield.toFixed(2) + "%" : "N/A"}
- 52週高値: ${input.stockInfo.fiftyTwoWeekHigh.toLocaleString()} 円
- 52週安値: ${input.stockInfo.fiftyTwoWeekLow.toLocaleString()} 円

■ 財務データ
${financialContext}

■ 財務健全性評価
- 総合グレード: ${input.financialSummary.healthAssessment.grade}
- 総合スコア: ${input.financialSummary.healthAssessment.score}/100
- 収益性: ${input.financialSummary.healthAssessment.profitabilityScore}/100
- 安全性: ${input.financialSummary.healthAssessment.safetyScore}/100
- 効率性: ${input.financialSummary.healthAssessment.efficiencyScore}/100
- 成長性: ${input.financialSummary.healthAssessment.growthScore}/100
- コメント: ${input.financialSummary.healthAssessment.comments.join("; ")}

■ 競合分析データ
${competitorContext}

■ ニュース・市場環境
${newsContext}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI からのレスポンスが空です");
    }

    const parsed = JSON.parse(content) as {
      executiveSummary: string;
      businessOverview: string;
      financialAnalysis: string;
      competitiveAnalysis: string;
      marketEnvironment: string;
      riskFactors: string;
      investmentJudgment: {
        rating: InvestmentRating;
        rationale: string;
        confidence: number;
      };
      targetPriceRange: {
        low: number;
        base: number;
        high: number;
        methodology: string;
      };
    };

    const companyName =
      input.stockInfo.longName || input.stockInfo.shortName;

    // 目標株価のアップサイド計算
    const upside =
      ((parsed.targetPriceRange.base - input.currentPrice) /
        input.currentPrice) *
      100;

    const sections: FullReport["sections"] = {
      executiveSummary: parsed.executiveSummary,
      businessOverview: parsed.businessOverview,
      financialAnalysis: parsed.financialAnalysis,
      competitiveAnalysis: parsed.competitiveAnalysis,
      swotAnalysis: swot,
      marketEnvironment: parsed.marketEnvironment,
      riskFactors: parsed.riskFactors,
      investmentJudgment: parsed.investmentJudgment,
      targetPriceRange: {
        ...parsed.targetPriceRange,
        currentPrice: input.currentPrice,
        upside: Math.round(upside * 10) / 10,
      },
    };

    // Markdown 全文生成
    const fullMarkdown = buildFullMarkdown(companyName, input.ticker, sections);

    return {
      title: `${companyName} (${input.ticker}) 企業分析レポート`,
      generatedAt: new Date(),
      companyName,
      ticker: input.ticker,
      sections,
      fullMarkdown,
    };
  } catch (error) {
    if (error instanceof ReportGenerationError) throw error;
    throw new ReportGenerationError(
      `フルレポートの生成に失敗しました: ${(error as Error).message}`
    );
  }
}

// ---------------------------------------------------------------------------
// 簡易分析 (FREE プラン用)
// ---------------------------------------------------------------------------

/**
 * 簡易分析を生成する (FREE プラン用)
 *
 * フルレポートよりも簡潔な分析で、主要指標のハイライトと一言コメントを返す。
 *
 * @param companyName      - 企業名
 * @param financialSummary - 財務指標サマリー
 * @param stockInfo        - 企業基本情報 (オプション)
 * @returns 簡易分析結果
 * @throws {ReportGenerationError} 生成失敗時
 *
 * @example
 * ```ts
 * const quick = await generateQuickAnalysis("トヨタ自動車", summary, info);
 * console.log(`${quick.healthGrade}: ${quick.comment}`);
 * ```
 */
export async function generateQuickAnalysis(
  companyName: string,
  financialSummary: FinancialSummary,
  stockInfo?: StockInfo | null
): Promise<QuickAnalysis> {
  try {
    // 主要指標のハイライトを構築
    const keyMetrics = buildKeyMetrics(financialSummary);

    const metricsText = keyMetrics
      .map((m) => `- ${m.label}: ${m.value} (${m.evaluation})`)
      .join("\n");

    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      temperature: 0.3,
      max_tokens: 1500,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `あなたは金融アナリストです。企業の財務データを簡潔に分析してください。

以下の JSON 形式で回答してください:
{
  "summary": "3-5文の概要 (投資初心者にもわかりやすく)",
  "quickRating": "強気" | "やや強気" | "中立" | "やや弱気" | "弱気",
  "comment": "一言コメント (投資判断のヒントになるような、印象的な一文)"
}`,
        },
        {
          role: "user",
          content: `${companyName} の簡易分析を行ってください。

業種: ${stockInfo?.sector ?? "不明"}
業界: ${stockInfo?.industry ?? "不明"}
事業概要: ${stockInfo?.longBusinessSummary?.slice(0, 300) ?? "不明"}

財務健全性グレード: ${financialSummary.healthAssessment.grade} (${financialSummary.healthAssessment.score}/100点)

主要指標:
${metricsText}

評価コメント:
${financialSummary.healthAssessment.comments.join("\n")}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI からのレスポンスが空です");
    }

    const parsed = JSON.parse(content) as {
      summary: string;
      quickRating: InvestmentRating;
      comment: string;
    };

    return {
      companyName,
      generatedAt: new Date(),
      summary: parsed.summary,
      keyMetrics,
      healthGrade: financialSummary.healthAssessment.grade,
      quickRating: parsed.quickRating,
      comment: parsed.comment,
    };
  } catch (error) {
    if (error instanceof ReportGenerationError) throw error;
    throw new ReportGenerationError(
      `簡易分析の生成に失敗しました: ${(error as Error).message}`
    );
  }
}

// ---------------------------------------------------------------------------
// SWOT 分析
// ---------------------------------------------------------------------------

/**
 * SWOT 分析を生成する
 *
 * @param companyName      - 企業名
 * @param stockInfo        - 企業基本情報 (オプション)
 * @param financialSummary - 財務サマリー (オプション)
 * @param newsDigest       - ニュースダイジェスト (オプション)
 * @returns SWOT 分析結果
 * @throws {ReportGenerationError} 生成失敗時
 *
 * @example
 * ```ts
 * const swot = await generateSWOT("トヨタ自動車", stockInfo, summary);
 * console.log("強み:", swot.strengths.join(", "));
 * ```
 */
export async function generateSWOT(
  companyName: string,
  stockInfo?: StockInfo | null,
  financialSummary?: FinancialSummary | null,
  newsDigest?: NewsDigest | null
): Promise<SWOTAnalysis> {
  try {
    let contextText = `企業名: ${companyName}\n`;

    if (stockInfo) {
      contextText += `業種: ${stockInfo.sector}\n`;
      contextText += `業界: ${stockInfo.industry}\n`;
      contextText += `従業員数: ${stockInfo.fullTimeEmployees?.toLocaleString() ?? "不明"}名\n`;
      contextText += `事業概要: ${stockInfo.longBusinessSummary}\n`;
      contextText += `時価総額: ${stockInfo.marketCap ? (stockInfo.marketCap / 100_000_000).toLocaleString() + "億円" : "不明"}\n`;
    }

    if (financialSummary) {
      contextText += `\n■ 財務状況\n`;
      contextText += `- 財務健全性: ${financialSummary.healthAssessment.grade} (${financialSummary.healthAssessment.score}/100)\n`;
      contextText += `- ROE: ${financialSummary.profitability.roe?.toFixed(1) ?? "N/A"}%\n`;
      contextText += `- 営業利益率: ${financialSummary.profitability.operatingMargin?.toFixed(1) ?? "N/A"}%\n`;
      contextText += `- D/Eレシオ: ${financialSummary.safety.debtToEquity?.toFixed(2) ?? "N/A"}倍\n`;
      contextText += `- 売上成長率 (YoY): ${financialSummary.growth.revenueGrowthYoY?.toFixed(1) ?? "N/A"}%\n`;
      contextText += `- 評価コメント: ${financialSummary.healthAssessment.comments.join("; ")}\n`;
    }

    if (newsDigest) {
      contextText += `\n■ 直近のニュース動向\n`;
      contextText += `- 総合センチメント: ${newsDigest.overallSentiment.overall}\n`;
      contextText += `- サマリー: ${newsDigest.executiveSummary}\n`;
      if (newsDigest.keyTopics.length > 0) {
        contextText += `- 主要トピック: ${newsDigest.keyTopics.map((t) => t.topic).join(", ")}\n`;
      }
    }

    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      temperature: 0.3,
      max_tokens: 2000,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `あなたは戦略コンサルタントです。
企業の SWOT 分析を行ってください。各項目は具体的かつ実用的な内容にしてください。

以下の JSON 形式で回答してください:
{
  "strengths": ["強み1", "強み2", "強み3", ...],
  "weaknesses": ["弱み1", "弱み2", "弱み3", ...],
  "opportunities": ["機会1", "機会2", "機会3", ...],
  "threats": ["脅威1", "脅威2", "脅威3", ...],
  "summary": "SWOT分析の総合コメント (3-5文、戦略的示唆を含む)"
}

各カテゴリ 3-5 項目を挙げてください。抽象的な一般論ではなく、この企業固有の具体的な内容にしてください。`,
        },
        {
          role: "user",
          content: `以下の企業の SWOT 分析を行ってください:\n\n${contextText}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI からのレスポンスが空です");
    }

    return JSON.parse(content) as SWOTAnalysis;
  } catch (error) {
    if (error instanceof ReportGenerationError) throw error;
    throw new ReportGenerationError(
      `SWOT 分析の生成に失敗しました: ${(error as Error).message}`
    );
  }
}

// ---------------------------------------------------------------------------
// 内部ヘルパー
// ---------------------------------------------------------------------------

/**
 * 財務データのコンテキスト文字列を生成する
 */
function buildFinancialContext(input: ReportInput): string {
  const fd = input.currentFinancials;
  const fs = input.financialSummary;

  let ctx = `【当期実績 (${fd.fiscalYear})】\n`;
  ctx += `- 売上高: ${fd.revenue ? (fd.revenue / 100_000_000).toLocaleString() + "億円" : "N/A"}\n`;
  ctx += `- 営業利益: ${fd.operatingIncome ? (fd.operatingIncome / 100_000_000).toLocaleString() + "億円" : "N/A"}\n`;
  ctx += `- 経常利益: ${fd.ordinaryIncome ? (fd.ordinaryIncome / 100_000_000).toLocaleString() + "億円" : "N/A"}\n`;
  ctx += `- 当期純利益: ${fd.netIncome ? (fd.netIncome / 100_000_000).toLocaleString() + "億円" : "N/A"}\n`;
  ctx += `- 総資産: ${fd.totalAssets ? (fd.totalAssets / 100_000_000).toLocaleString() + "億円" : "N/A"}\n`;
  ctx += `- 純資産: ${fd.netAssets ? (fd.netAssets / 100_000_000).toLocaleString() + "億円" : "N/A"}\n`;
  ctx += `- EPS: ${fd.eps ? fd.eps.toLocaleString() + "円" : "N/A"}\n`;
  ctx += `- 配当: ${fd.dividendPerShare ? fd.dividendPerShare.toLocaleString() + "円" : "N/A"}\n`;

  ctx += `\n【主要指標】\n`;
  ctx += `- ROE: ${fs.profitability.roe?.toFixed(1) ?? "N/A"}%\n`;
  ctx += `- ROA: ${fs.profitability.roa?.toFixed(1) ?? "N/A"}%\n`;
  ctx += `- 営業利益率: ${fs.profitability.operatingMargin?.toFixed(1) ?? "N/A"}%\n`;
  ctx += `- 純利益率: ${fs.profitability.netMargin?.toFixed(1) ?? "N/A"}%\n`;
  ctx += `- D/Eレシオ: ${fs.safety.debtToEquity?.toFixed(2) ?? "N/A"}倍\n`;
  ctx += `- 流動比率: ${fs.safety.currentRatio?.toFixed(0) ?? "N/A"}%\n`;

  if (fs.growth.revenueGrowthYoY !== null) {
    ctx += `- 売上成長率 (YoY): ${fs.growth.revenueGrowthYoY.toFixed(1)}%\n`;
  }
  if (fs.growth.revenueCAGR !== null) {
    ctx += `- 売上 CAGR: ${fs.growth.revenueCAGR.toFixed(1)}%\n`;
  }

  // 過年度データ
  if (input.historicalFinancials && input.historicalFinancials.length > 0) {
    ctx += `\n【過年度推移】\n`;
    for (const h of input.historicalFinancials) {
      ctx += `${h.fiscalYear}: 売上 ${h.revenue ? (h.revenue / 100_000_000).toLocaleString() + "億円" : "N/A"}, `;
      ctx += `営業利益 ${h.operatingIncome ? (h.operatingIncome / 100_000_000).toLocaleString() + "億円" : "N/A"}, `;
      ctx += `純利益 ${h.netIncome ? (h.netIncome / 100_000_000).toLocaleString() + "億円" : "N/A"}\n`;
    }
  }

  return ctx;
}

/**
 * 競合分析のコンテキスト文字列を生成する
 */
function buildCompetitorContext(input: ReportInput): string {
  if (!input.competitorComparison || input.competitorComparison.length === 0) {
    return "競合分析データなし";
  }

  let ctx = "";
  for (const comp of input.competitorComparison) {
    ctx += `\n【${comp.metric}】 (業界平均: ${comp.industryAverage?.toFixed(1) ?? "N/A"})\n`;
    for (const v of comp.values) {
      ctx += `  ${v.rank}位 ${v.company} (${v.ticker}): ${v.value?.toFixed(1) ?? "N/A"}\n`;
    }
  }

  return ctx;
}

/**
 * ニュースのコンテキスト文字列を生成する
 */
function buildNewsContext(input: ReportInput): string {
  if (!input.newsDigest) {
    return "ニュースデータなし";
  }

  const nd = input.newsDigest;
  let ctx = `記事数: ${nd.totalArticles}件\n`;
  ctx += `センチメント: ${nd.overallSentiment.overall} (スコア: ${nd.overallSentiment.overallScore})\n`;
  ctx += `サマリー: ${nd.executiveSummary}\n`;
  ctx += `投資家への影響度: ${nd.investorImpact}\n`;
  ctx += `投資家コメント: ${nd.investorComment}\n`;

  if (nd.keyTopics.length > 0) {
    ctx += `\n主要トピック:\n`;
    for (const t of nd.keyTopics) {
      ctx += `- ${t.topic} (${t.sentiment}): ${t.summary}\n`;
    }
  }

  if (nd.highlights.length > 0) {
    ctx += `\n注目ニュース:\n`;
    for (const h of nd.highlights) {
      ctx += `- [${h.importance}] ${h.title}: ${h.summary}\n`;
    }
  }

  return ctx;
}

/**
 * 主要指標のハイライトリストを構築する
 */
function buildKeyMetrics(
  fs: FinancialSummary
): QuickAnalysis["keyMetrics"] {
  const metrics: QuickAnalysis["keyMetrics"] = [];

  if (fs.profitability.roe !== null) {
    metrics.push({
      label: "ROE (自己資本利益率)",
      value: `${fs.profitability.roe.toFixed(1)}%`,
      evaluation: fs.profitability.roe >= 8 ? "good" : fs.profitability.roe >= 0 ? "neutral" : "caution",
    });
  }

  if (fs.profitability.operatingMargin !== null) {
    metrics.push({
      label: "営業利益率",
      value: `${fs.profitability.operatingMargin.toFixed(1)}%`,
      evaluation:
        fs.profitability.operatingMargin >= 10
          ? "good"
          : fs.profitability.operatingMargin >= 0
            ? "neutral"
            : "caution",
    });
  }

  if (fs.safety.debtToEquity !== null) {
    metrics.push({
      label: "D/Eレシオ",
      value: `${fs.safety.debtToEquity.toFixed(2)}倍`,
      evaluation:
        fs.safety.debtToEquity < 1.0
          ? "good"
          : fs.safety.debtToEquity < 2.0
            ? "neutral"
            : "caution",
    });
  }

  if (fs.safety.currentRatio !== null) {
    metrics.push({
      label: "流動比率",
      value: `${fs.safety.currentRatio.toFixed(0)}%`,
      evaluation:
        fs.safety.currentRatio >= 150
          ? "good"
          : fs.safety.currentRatio >= 100
            ? "neutral"
            : "caution",
    });
  }

  if (fs.growth.revenueGrowthYoY !== null) {
    metrics.push({
      label: "売上成長率 (前年比)",
      value: `${fs.growth.revenueGrowthYoY.toFixed(1)}%`,
      evaluation:
        fs.growth.revenueGrowthYoY >= 5
          ? "good"
          : fs.growth.revenueGrowthYoY >= 0
            ? "neutral"
            : "caution",
    });
  }

  if (fs.valuation.per !== null) {
    metrics.push({
      label: "PER (株価収益率)",
      value: `${fs.valuation.per.toFixed(1)}倍`,
      evaluation:
        fs.valuation.per > 0 && fs.valuation.per < 20
          ? "good"
          : fs.valuation.per >= 20 && fs.valuation.per < 40
            ? "neutral"
            : "caution",
    });
  }

  return metrics;
}

/**
 * フルレポートの Markdown 全文を構築する
 */
function buildFullMarkdown(
  companyName: string,
  ticker: string,
  sections: FullReport["sections"]
): string {
  const now = new Date().toISOString().slice(0, 10);
  const tp = sections.targetPriceRange;

  let md = `# ${companyName} (${ticker}) 企業分析レポート\n\n`;
  md += `**作成日:** ${now}\n\n`;
  md += `---\n\n`;

  // 投資判断サマリー
  md += `> **投資判断: ${sections.investmentJudgment.rating}** (確信度: ${sections.investmentJudgment.confidence}/5)\n`;
  md += `> 目標株価: ${tp.low.toLocaleString()} - ${tp.high.toLocaleString()} 円 (基準値: ${tp.base.toLocaleString()} 円)\n`;
  md += `> 現在株価: ${tp.currentPrice.toLocaleString()} 円 | アップサイド: ${tp.upside > 0 ? "+" : ""}${tp.upside}%\n\n`;
  md += `---\n\n`;

  // 1. エグゼクティブサマリー
  md += `## 1. エグゼクティブサマリー\n\n${sections.executiveSummary}\n\n`;

  // 2. 事業概要
  md += `## 2. 事業概要\n\n${sections.businessOverview}\n\n`;

  // 3. 財務分析
  md += `## 3. 財務分析\n\n${sections.financialAnalysis}\n\n`;

  // 4. 競合分析
  md += `## 4. 競合分析\n\n${sections.competitiveAnalysis}\n\n`;

  // 5. SWOT 分析
  const swot = sections.swotAnalysis;
  md += `## 5. SWOT 分析\n\n`;
  md += `### 強み (Strengths)\n${swot.strengths.map((s) => `- ${s}`).join("\n")}\n\n`;
  md += `### 弱み (Weaknesses)\n${swot.weaknesses.map((w) => `- ${w}`).join("\n")}\n\n`;
  md += `### 機会 (Opportunities)\n${swot.opportunities.map((o) => `- ${o}`).join("\n")}\n\n`;
  md += `### 脅威 (Threats)\n${swot.threats.map((t) => `- ${t}`).join("\n")}\n\n`;
  md += `**総合評価:** ${swot.summary}\n\n`;

  // 6. 市場環境・ニュース分析
  md += `## 6. 市場環境・ニュース分析\n\n${sections.marketEnvironment}\n\n`;

  // 7. リスク要因
  md += `## 7. リスク要因\n\n${sections.riskFactors}\n\n`;

  // 8. 投資判断
  md += `## 8. 投資判断\n\n`;
  md += `**総合評価: ${sections.investmentJudgment.rating}** (確信度: ${sections.investmentJudgment.confidence}/5)\n\n`;
  md += `${sections.investmentJudgment.rationale}\n\n`;

  // 9. 目標株価レンジ
  md += `## 9. 目標株価レンジ\n\n`;
  md += `| | 下限 | 基準値 | 上限 |\n`;
  md += `|---|---|---|---|\n`;
  md += `| 目標株価 | ${tp.low.toLocaleString()} 円 | ${tp.base.toLocaleString()} 円 | ${tp.high.toLocaleString()} 円 |\n\n`;
  md += `- 現在株価: ${tp.currentPrice.toLocaleString()} 円\n`;
  md += `- アップサイド (基準値比): ${tp.upside > 0 ? "+" : ""}${tp.upside}%\n`;
  md += `- 算出方法: ${tp.methodology}\n\n`;

  // 免責事項
  md += `---\n\n`;
  md += `*本レポートは AI により自動生成されたものであり、投資助言を構成するものではありません。`;
  md += `投資判断は必ずご自身の責任で行ってください。*\n`;

  return md;
}
