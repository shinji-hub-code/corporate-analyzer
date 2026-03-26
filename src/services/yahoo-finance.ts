/**
 * Yahoo Finance データ取得サービス
 *
 * yahoo-finance2 ライブラリを使用して株価・市場データを取得する。
 * 日本株 (.T サフィックス) に対応。
 *
 * @see https://www.npmjs.com/package/yahoo-finance2
 */

import yahooFinance from "yahoo-finance2";

// ---------------------------------------------------------------------------
// 型定義
// ---------------------------------------------------------------------------

/** 現在の株価情報 */
export interface StockPrice {
  /** ティッカーシンボル */
  ticker: string;
  /** 企業名 */
  name: string;
  /** 現在値 */
  price: number;
  /** 通貨 */
  currency: string;
  /** 前日比 */
  change: number;
  /** 前日比 (%) */
  changePercent: number;
  /** 出来高 */
  volume: number;
  /** 市場 (東証プライム等) */
  exchange: string;
  /** 取得日時 */
  timestamp: Date;
}

/** 過去の株価データ (1 行分) */
export interface HistoricalPrice {
  date: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  adjClose: number;
  volume: number;
}

/** 期間指定 */
export type PricePeriod =
  | "1d"
  | "5d"
  | "1mo"
  | "3mo"
  | "6mo"
  | "1y"
  | "2y"
  | "5y"
  | "10y"
  | "max";

/** 企業基本情報 */
export interface StockInfo {
  /** ティッカーシンボル */
  ticker: string;
  /** 企業名 (短縮) */
  shortName: string;
  /** 企業名 (正式) */
  longName: string;
  /** 業種 */
  sector: string;
  /** 業界 */
  industry: string;
  /** 国 */
  country: string;
  /** ウェブサイト */
  website: string;
  /** 従業員数 */
  fullTimeEmployees: number | null;
  /** 事業概要 */
  longBusinessSummary: string;
  /** 時価総額 */
  marketCap: number | null;
  /** 株価収益率 (PER) */
  trailingPE: number | null;
  /** 予想 PER */
  forwardPE: number | null;
  /** 株価純資産倍率 (PBR) */
  priceToBook: number | null;
  /** 配当利回り (%) */
  dividendYield: number | null;
  /** EPS (1株当たり利益) */
  trailingEps: number | null;
  /** 52 週高値 */
  fiftyTwoWeekHigh: number;
  /** 52 週安値 */
  fiftyTwoWeekLow: number;
  /** 50 日移動平均 */
  fiftyDayAverage: number;
  /** 200 日移動平均 */
  twoHundredDayAverage: number;
  /** 平均出来高 */
  averageVolume: number;
  /** ベータ値 */
  beta: number | null;
}

/** ニュース記事 */
export interface MarketNewsItem {
  title: string;
  link: string;
  publisher: string;
  publishedAt: Date;
  summary: string;
  thumbnail: string | null;
}

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

/**
 * 日本株ティッカーを正規化する
 *
 * 4 桁の証券コードが渡された場合は ".T" サフィックスを付与する。
 *
 * @param ticker - ティッカーシンボル (例: "7203", "7203.T", "AAPL")
 * @returns 正規化されたティッカー
 */
function normalizeTicker(ticker: string): string {
  const trimmed = ticker.trim().toUpperCase();

  // 4 桁数字のみの場合は日本株とみなして .T を付与
  if (/^\d{4}$/.test(trimmed)) {
    return `${trimmed}.T`;
  }

  return trimmed;
}

// ---------------------------------------------------------------------------
// エラークラス
// ---------------------------------------------------------------------------

/** Yahoo Finance 固有のエラー */
export class YahooFinanceError extends Error {
  constructor(
    message: string,
    public readonly ticker: string
  ) {
    super(message);
    this.name = "YahooFinanceError";
  }
}

// ---------------------------------------------------------------------------
// 公開 API
// ---------------------------------------------------------------------------

/**
 * 現在の株価を取得する
 *
 * @param ticker - ティッカーシンボル (例: "7203" or "7203.T" or "AAPL")
 * @returns 現在の株価情報
 * @throws {YahooFinanceError} データ取得失敗時
 *
 * @example
 * ```ts
 * const price = await getStockPrice("7203"); // トヨタ自動車
 * console.log(`${price.name}: ${price.price} ${price.currency}`);
 * ```
 */
export async function getStockPrice(ticker: string): Promise<StockPrice> {
  const symbol = normalizeTicker(ticker);

  try {
    const quote = await yahooFinance.quote(symbol);

    return {
      ticker: symbol,
      name: quote.shortName ?? quote.longName ?? symbol,
      price: quote.regularMarketPrice ?? 0,
      currency: quote.currency ?? "JPY",
      change: quote.regularMarketChange ?? 0,
      changePercent: quote.regularMarketChangePercent ?? 0,
      volume: quote.regularMarketVolume ?? 0,
      exchange: quote.fullExchangeName ?? quote.exchange ?? "",
      timestamp: new Date(quote.regularMarketTime ?? Date.now()),
    };
  } catch (error) {
    throw new YahooFinanceError(
      `株価データの取得に失敗しました (${symbol}): ${(error as Error).message}`,
      symbol
    );
  }
}

/**
 * 過去の株価データを取得する
 *
 * @param ticker - ティッカーシンボル
 * @param period - 期間 (デフォルト "1y")
 * @returns 日次の株価データ配列
 * @throws {YahooFinanceError} データ取得失敗時
 *
 * @example
 * ```ts
 * const prices = await getHistoricalPrices("7203", "2y");
 * console.log(`${prices.length} 日分のデータを取得`);
 * ```
 */
export async function getHistoricalPrices(
  ticker: string,
  period: PricePeriod = "1y"
): Promise<HistoricalPrice[]> {
  const symbol = normalizeTicker(ticker);

  try {
    const result = await yahooFinance.chart(symbol, {
      period1: calculateStartDate(period),
      interval: "1d",
    });

    if (!result.quotes || result.quotes.length === 0) {
      throw new Error("株価データが空です");
    }

    return result.quotes.map((q) => ({
      date: new Date(q.date),
      open: q.open ?? 0,
      high: q.high ?? 0,
      low: q.low ?? 0,
      close: q.close ?? 0,
      adjClose: q.adjclose ?? q.close ?? 0,
      volume: q.volume ?? 0,
    }));
  } catch (error) {
    if (error instanceof YahooFinanceError) throw error;
    throw new YahooFinanceError(
      `過去株価データの取得に失敗しました (${symbol}): ${(error as Error).message}`,
      symbol
    );
  }
}

/**
 * 企業の基本情報・バリュエーション指標を取得する
 *
 * @param ticker - ティッカーシンボル
 * @returns 企業基本情報
 * @throws {YahooFinanceError} データ取得失敗時
 *
 * @example
 * ```ts
 * const info = await getStockInfo("7203");
 * console.log(`PER: ${info.trailingPE}, PBR: ${info.priceToBook}`);
 * ```
 */
export async function getStockInfo(ticker: string): Promise<StockInfo> {
  const symbol = normalizeTicker(ticker);

  try {
    const [quote, summary] = await Promise.all([
      yahooFinance.quote(symbol),
      yahooFinance.quoteSummary(symbol, {
        modules: ["assetProfile", "defaultKeyStatistics", "summaryDetail", "financialData"],
      }),
    ]);

    const profile = summary.assetProfile;
    const keyStats = summary.defaultKeyStatistics;
    const summaryDetail = summary.summaryDetail;

    return {
      ticker: symbol,
      shortName: quote.shortName ?? "",
      longName: quote.longName ?? quote.shortName ?? "",
      sector: profile?.sector ?? "",
      industry: profile?.industry ?? "",
      country: profile?.country ?? "",
      website: profile?.website ?? "",
      fullTimeEmployees: profile?.fullTimeEmployees ?? null,
      longBusinessSummary: profile?.longBusinessSummary ?? "",
      marketCap: quote.marketCap ?? null,
      trailingPE: quote.trailingPE ?? summaryDetail?.trailingPE ?? null,
      forwardPE: quote.forwardPE ?? keyStats?.forwardPE ?? null,
      priceToBook: keyStats?.priceToBook ?? summaryDetail?.priceToBook ?? null,
      dividendYield: summaryDetail?.dividendYield
        ? summaryDetail.dividendYield * 100
        : null,
      trailingEps: quote.epsTrailingTwelveMonths ?? null,
      fiftyTwoWeekHigh: quote.fiftyTwoWeekHigh ?? 0,
      fiftyTwoWeekLow: quote.fiftyTwoWeekLow ?? 0,
      fiftyDayAverage: quote.fiftyDayAverage ?? 0,
      twoHundredDayAverage: quote.twoHundredDayAverage ?? 0,
      averageVolume: quote.averageVolume ?? 0,
      beta: keyStats?.beta ?? null,
    };
  } catch (error) {
    throw new YahooFinanceError(
      `企業情報の取得に失敗しました (${symbol}): ${(error as Error).message}`,
      symbol
    );
  }
}

/**
 * 企業に関連する市場ニュースを取得する
 *
 * @param ticker - ティッカーシンボル
 * @param count  - 取得件数 (デフォルト 10)
 * @returns ニュース記事のリスト
 * @throws {YahooFinanceError} データ取得失敗時
 *
 * @example
 * ```ts
 * const news = await getMarketNews("7203", 5);
 * news.forEach((n) => console.log(n.title));
 * ```
 */
export async function getMarketNews(
  ticker: string,
  count = 10
): Promise<MarketNewsItem[]> {
  const symbol = normalizeTicker(ticker);

  try {
    const result = await yahooFinance.search(symbol, {
      newsCount: count,
      quotesCount: 0,
    });

    if (!result.news || result.news.length === 0) {
      return [];
    }

    return result.news.map((item) => ({
      title: item.title,
      link: item.link,
      publisher: item.publisher ?? "",
      publishedAt: new Date(item.providerPublishTime ?? Date.now()),
      summary: (item as Record<string, unknown>).summary as string ?? "",
      thumbnail:
        item.thumbnail?.resolutions?.[0]?.url ?? null,
    }));
  } catch (error) {
    throw new YahooFinanceError(
      `ニュースの取得に失敗しました (${symbol}): ${(error as Error).message}`,
      symbol
    );
  }
}

// ---------------------------------------------------------------------------
// ユーティリティ
// ---------------------------------------------------------------------------

/**
 * 期間文字列から開始日を算出する
 */
function calculateStartDate(period: PricePeriod): Date {
  const now = new Date();

  const periodMap: Record<PricePeriod, () => Date> = {
    "1d": () => {
      const d = new Date(now);
      d.setDate(d.getDate() - 1);
      return d;
    },
    "5d": () => {
      const d = new Date(now);
      d.setDate(d.getDate() - 5);
      return d;
    },
    "1mo": () => {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 1);
      return d;
    },
    "3mo": () => {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 3);
      return d;
    },
    "6mo": () => {
      const d = new Date(now);
      d.setMonth(d.getMonth() - 6);
      return d;
    },
    "1y": () => {
      const d = new Date(now);
      d.setFullYear(d.getFullYear() - 1);
      return d;
    },
    "2y": () => {
      const d = new Date(now);
      d.setFullYear(d.getFullYear() - 2);
      return d;
    },
    "5y": () => {
      const d = new Date(now);
      d.setFullYear(d.getFullYear() - 5);
      return d;
    },
    "10y": () => {
      const d = new Date(now);
      d.setFullYear(d.getFullYear() - 10);
      return d;
    },
    max: () => new Date("1970-01-01"),
  };

  return periodMap[period]();
}
