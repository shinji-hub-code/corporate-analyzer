/**
 * ニュース分析サービス
 *
 * Google News RSS 等からニュースを取得し、
 * OpenAI を利用してセンチメント分析・キートピック抽出・ダイジェスト生成を行う。
 */

import OpenAI from "openai";
import { XMLParser } from "fast-xml-parser";

// ---------------------------------------------------------------------------
// 型定義
// ---------------------------------------------------------------------------

/** ニュース記事 */
export interface NewsArticle {
  /** タイトル */
  title: string;
  /** リンク URL */
  link: string;
  /** 配信元 */
  source: string;
  /** 公開日時 */
  publishedAt: Date;
  /** 概要 */
  description: string;
}

/** センチメント分析結果 */
export interface SentimentResult {
  /** 総合センチメント */
  overall: "positive" | "neutral" | "negative";
  /** 総合スコア (-1.0 〜 1.0) */
  overallScore: number;
  /** 記事ごとのセンチメント */
  articles: {
    title: string;
    sentiment: "positive" | "neutral" | "negative";
    score: number;
    /** センチメント判定理由 */
    reason: string;
  }[];
  /** サマリーコメント */
  summary: string;
}

/** キートピック */
export interface KeyTopic {
  /** トピック名 */
  topic: string;
  /** 関連度スコア (0-1) */
  relevance: number;
  /** 関連記事数 */
  articleCount: number;
  /** センチメント */
  sentiment: "positive" | "neutral" | "negative";
  /** 概要 */
  summary: string;
}

/** ニュースダイジェスト */
export interface NewsDigest {
  /** 企業名 */
  companyName: string;
  /** 対象期間 */
  period: { from: Date; to: Date };
  /** 記事総数 */
  totalArticles: number;
  /** エグゼクティブサマリー */
  executiveSummary: string;
  /** 主要トピック */
  keyTopics: KeyTopic[];
  /** 総合センチメント */
  overallSentiment: SentimentResult;
  /** 注目すべきニュース (最大 5 件) */
  highlights: {
    title: string;
    link: string;
    importance: "high" | "medium" | "low";
    summary: string;
  }[];
  /** 投資家への影響度 */
  investorImpact: "high" | "medium" | "low";
  /** 投資家向けコメント */
  investorComment: string;
}

// ---------------------------------------------------------------------------
// 設定
// ---------------------------------------------------------------------------

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const GOOGLE_NEWS_RSS_BASE = "https://news.google.com/rss/search";

/** モデル設定 */
const AI_MODEL = "gpt-4o";

// ---------------------------------------------------------------------------
// エラークラス
// ---------------------------------------------------------------------------

/** ニュース分析固有のエラー */
export class NewsAnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NewsAnalysisError";
  }
}

// ---------------------------------------------------------------------------
// ニュース取得
// ---------------------------------------------------------------------------

/**
 * 企業に関連するニュースを取得する
 *
 * Google News RSS フィードを使用して、指定企業名に関連する
 * 最新ニュースを取得する。
 *
 * @param companyName - 企業名 (例: "トヨタ自動車")
 * @param days        - 過去何日分を取得するか (デフォルト 7)
 * @param maxArticles - 最大取得件数 (デフォルト 20)
 * @returns ニュース記事配列
 * @throws {NewsAnalysisError} 取得失敗時
 *
 * @example
 * ```ts
 * const articles = await fetchCompanyNews("トヨタ自動車", 14);
 * console.log(`${articles.length} 件のニュースを取得`);
 * ```
 */
export async function fetchCompanyNews(
  companyName: string,
  days = 7,
  maxArticles = 20
): Promise<NewsArticle[]> {
  if (!companyName || companyName.trim().length === 0) {
    throw new NewsAnalysisError("企業名を指定してください");
  }

  try {
    const query = encodeURIComponent(`${companyName} 株式 OR 決算 OR 業績`);
    const url = `${GOOGLE_NEWS_RSS_BASE}?q=${query}&hl=ja&gl=JP&ceid=JP:ja`;

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; CorporateAnalyzer/1.0)",
      },
    });

    if (!response.ok) {
      throw new Error(`RSS フィード取得エラー: ${response.status}`);
    }

    const xml = await response.text();
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "@_",
    });
    const parsed = parser.parse(xml);

    const channel = parsed?.rss?.channel;
    if (!channel || !channel.item) {
      return [];
    }

    const items: unknown[] = Array.isArray(channel.item)
      ? channel.item
      : [channel.item];

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const articles: NewsArticle[] = items
      .map((item: unknown) => {
        const i = item as Record<string, unknown>;
        const pubDate = new Date(String(i.pubDate ?? ""));

        // 配信元の抽出 (Google News のタイトルは "タイトル - ソース" 形式)
        const titleStr = String(i.title ?? "");
        const sourceSeparator = titleStr.lastIndexOf(" - ");
        const title =
          sourceSeparator > 0
            ? titleStr.substring(0, sourceSeparator)
            : titleStr;
        const source =
          sourceSeparator > 0
            ? titleStr.substring(sourceSeparator + 3)
            : String((i.source as Record<string, unknown>)?.["#text"] ?? "不明");

        return {
          title,
          link: String(i.link ?? ""),
          source,
          publishedAt: pubDate,
          description: stripHtml(String(i.description ?? "")),
        };
      })
      .filter((a) => a.publishedAt >= cutoffDate)
      .slice(0, maxArticles);

    return articles;
  } catch (error) {
    if (error instanceof NewsAnalysisError) throw error;
    throw new NewsAnalysisError(
      `ニュースの取得に失敗しました: ${(error as Error).message}`
    );
  }
}

// ---------------------------------------------------------------------------
// センチメント分析
// ---------------------------------------------------------------------------

/**
 * ニュース記事群のセンチメント分析を実行する
 *
 * OpenAI GPT-4 を使用して、各記事と全体のセンチメントを判定する。
 *
 * @param articles - 分析対象のニュース記事配列
 * @returns センチメント分析結果
 * @throws {NewsAnalysisError} AI 分析失敗時
 *
 * @example
 * ```ts
 * const sentiment = await analyzeNewsSentiment(articles);
 * console.log(`総合: ${sentiment.overall} (${sentiment.overallScore})`);
 * ```
 */
export async function analyzeNewsSentiment(
  articles: NewsArticle[]
): Promise<SentimentResult> {
  if (articles.length === 0) {
    return {
      overall: "neutral",
      overallScore: 0,
      articles: [],
      summary: "分析対象のニュース記事がありません。",
    };
  }

  try {
    const articleTexts = articles
      .map(
        (a, i) =>
          `[記事${i + 1}] ${a.title}\n${a.description}\n(出典: ${a.source}, ${a.publishedAt.toISOString().slice(0, 10)})`
      )
      .join("\n\n");

    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `あなたは金融アナリスト向けのニュースセンチメント分析エンジンです。
与えられたニュース記事群について、投資判断に影響する観点からセンチメント分析を行ってください。

以下の JSON 形式で回答してください:
{
  "overall": "positive" | "neutral" | "negative",
  "overallScore": -1.0 〜 1.0 の数値,
  "articles": [
    {
      "index": 記事番号,
      "sentiment": "positive" | "neutral" | "negative",
      "score": -1.0 〜 1.0,
      "reason": "判定理由 (1文)"
    }
  ],
  "summary": "全体のセンチメントサマリー (2-3文)"
}`,
        },
        {
          role: "user",
          content: `以下のニュース記事群のセンチメント分析を行ってください:\n\n${articleTexts}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI からのレスポンスが空です");
    }

    const parsed = JSON.parse(content) as {
      overall: "positive" | "neutral" | "negative";
      overallScore: number;
      articles: {
        index: number;
        sentiment: "positive" | "neutral" | "negative";
        score: number;
        reason: string;
      }[];
      summary: string;
    };

    return {
      overall: parsed.overall,
      overallScore: parsed.overallScore,
      articles: parsed.articles.map((a) => ({
        title: articles[a.index - 1]?.title ?? `記事${a.index}`,
        sentiment: a.sentiment,
        score: a.score,
        reason: a.reason,
      })),
      summary: parsed.summary,
    };
  } catch (error) {
    if (error instanceof NewsAnalysisError) throw error;
    throw new NewsAnalysisError(
      `センチメント分析に失敗しました: ${(error as Error).message}`
    );
  }
}

// ---------------------------------------------------------------------------
// キートピック抽出
// ---------------------------------------------------------------------------

/**
 * ニュース記事群からキートピックを抽出する
 *
 * @param articles - 分析対象のニュース記事配列
 * @param maxTopics - 最大トピック数 (デフォルト 5)
 * @returns キートピック配列
 * @throws {NewsAnalysisError} AI 分析失敗時
 *
 * @example
 * ```ts
 * const topics = await extractKeyTopics(articles, 5);
 * topics.forEach((t) => console.log(`${t.topic}: ${t.summary}`));
 * ```
 */
export async function extractKeyTopics(
  articles: NewsArticle[],
  maxTopics = 5
): Promise<KeyTopic[]> {
  if (articles.length === 0) {
    return [];
  }

  try {
    const articleTexts = articles
      .map((a, i) => `[${i + 1}] ${a.title}: ${a.description}`)
      .join("\n");

    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `あなたはビジネスニュースのトピック分析エンジンです。
与えられたニュース記事群から、投資家にとって重要なキートピックを抽出してください。

以下の JSON 形式で回答してください:
{
  "topics": [
    {
      "topic": "トピック名 (簡潔に)",
      "relevance": 0.0 〜 1.0 の関連度,
      "articleCount": 関連する記事の数,
      "sentiment": "positive" | "neutral" | "negative",
      "summary": "トピックの要約 (1-2文)"
    }
  ]
}

最大 ${maxTopics} 件のトピックを、relevance の高い順に返してください。`,
        },
        {
          role: "user",
          content: `以下のニュース記事群からキートピックを抽出してください:\n\n${articleTexts}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI からのレスポンスが空です");
    }

    const parsed = JSON.parse(content) as { topics: KeyTopic[] };
    return parsed.topics.slice(0, maxTopics);
  } catch (error) {
    if (error instanceof NewsAnalysisError) throw error;
    throw new NewsAnalysisError(
      `キートピック抽出に失敗しました: ${(error as Error).message}`
    );
  }
}

// ---------------------------------------------------------------------------
// ニュースダイジェスト生成
// ---------------------------------------------------------------------------

/**
 * ニュースダイジェストを生成する
 *
 * 記事群を総合的に分析し、投資家向けのニュースダイジェストを作成する。
 *
 * @param companyName - 企業名
 * @param articles    - ニュース記事配列
 * @returns ニュースダイジェスト
 * @throws {NewsAnalysisError} AI 分析失敗時
 *
 * @example
 * ```ts
 * const digest = await generateNewsDigest("トヨタ自動車", articles);
 * console.log(digest.executiveSummary);
 * ```
 */
export async function generateNewsDigest(
  companyName: string,
  articles: NewsArticle[]
): Promise<NewsDigest> {
  if (articles.length === 0) {
    return {
      companyName,
      period: { from: new Date(), to: new Date() },
      totalArticles: 0,
      executiveSummary: `${companyName}に関する直近のニュース記事は見つかりませんでした。`,
      keyTopics: [],
      overallSentiment: {
        overall: "neutral",
        overallScore: 0,
        articles: [],
        summary: "分析対象のニュースがありません。",
      },
      highlights: [],
      investorImpact: "low",
      investorComment: "直近のニュースフローが乏しく、情報不足の状態です。",
    };
  }

  // センチメント分析とキートピック抽出を並列実行
  const [sentiment, keyTopics] = await Promise.all([
    analyzeNewsSentiment(articles),
    extractKeyTopics(articles),
  ]);

  // ダイジェスト生成
  try {
    const articleTexts = articles
      .map(
        (a, i) =>
          `[${i + 1}] ${a.title} (${a.source}, ${a.publishedAt.toISOString().slice(0, 10)})\n${a.description}`
      )
      .join("\n\n");

    const response = await openai.chat.completions.create({
      model: AI_MODEL,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `あなたはプロの証券アナリストです。
企業に関するニュース記事群を分析し、投資家向けのニュースダイジェストを作成してください。

以下の JSON 形式で回答してください:
{
  "executiveSummary": "エグゼクティブサマリー (3-5文、投資判断に影響する重要ポイントを簡潔に)",
  "highlights": [
    {
      "articleIndex": 記事番号,
      "importance": "high" | "medium" | "low",
      "summary": "注目ポイントの要約 (1文)"
    }
  ],
  "investorImpact": "high" | "medium" | "low",
  "investorComment": "投資家へのコメント (2-3文)"
}

highlights は最大 5 件、importance の高い順に返してください。`,
        },
        {
          role: "user",
          content: `${companyName}に関する以下のニュース記事群のダイジェストを作成してください:\n\n${articleTexts}`,
        },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error("AI からのレスポンスが空です");
    }

    const parsed = JSON.parse(content) as {
      executiveSummary: string;
      highlights: {
        articleIndex: number;
        importance: "high" | "medium" | "low";
        summary: string;
      }[];
      investorImpact: "high" | "medium" | "low";
      investorComment: string;
    };

    // 期間の算出
    const dates = articles.map((a) => a.publishedAt.getTime());
    const fromDate = new Date(Math.min(...dates));
    const toDate = new Date(Math.max(...dates));

    return {
      companyName,
      period: { from: fromDate, to: toDate },
      totalArticles: articles.length,
      executiveSummary: parsed.executiveSummary,
      keyTopics,
      overallSentiment: sentiment,
      highlights: parsed.highlights.map((h) => ({
        title: articles[h.articleIndex - 1]?.title ?? "",
        link: articles[h.articleIndex - 1]?.link ?? "",
        importance: h.importance,
        summary: h.summary,
      })),
      investorImpact: parsed.investorImpact,
      investorComment: parsed.investorComment,
    };
  } catch (error) {
    if (error instanceof NewsAnalysisError) throw error;
    throw new NewsAnalysisError(
      `ニュースダイジェストの生成に失敗しました: ${(error as Error).message}`
    );
  }
}

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

/**
 * HTML タグを除去する
 */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}
