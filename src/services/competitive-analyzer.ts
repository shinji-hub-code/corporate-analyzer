/**
 * 競合分析サービス
 *
 * 同業他社の検索、財務比較、市場シェア推定、
 * ポジショニングマップ生成、指標別ランキング等を提供する。
 */

import { getStockInfo, type StockInfo } from "./yahoo-finance";
import {
  calculateROE,
  calculateROA,
  calculateOperatingMargin,
  calculateNetMargin,
  calculateDebtToEquity,
  calculateCurrentRatio,
  type FinancialSummary,
} from "./financial-calculator";
import type { FinancialData } from "./edinet";

// ---------------------------------------------------------------------------
// 型定義
// ---------------------------------------------------------------------------

/** 競合企業情報 */
export interface CompetitorInfo {
  /** ティッカーシンボル */
  ticker: string;
  /** 企業名 */
  name: string;
  /** 業種 */
  sector: string;
  /** 業界 */
  industry: string;
  /** 時価総額 */
  marketCap: number | null;
  /** PER */
  trailingPE: number | null;
  /** PBR */
  priceToBook: number | null;
  /** 配当利回り (%) */
  dividendYield: number | null;
}

/** 財務比較結果 */
export interface FinancialComparison {
  /** 比較指標名 */
  metric: string;
  /** 指標の説明 */
  description: string;
  /** 各社の値 */
  values: {
    company: string;
    ticker: string;
    value: number | null;
    rank: number;
  }[];
  /** 業界平均 */
  industryAverage: number | null;
  /** 業界中央値 */
  industryMedian: number | null;
}

/** 市場シェア推定結果 */
export interface MarketShareEstimate {
  /** 企業名 */
  company: string;
  /** ティッカーシンボル */
  ticker: string;
  /** 売上高 */
  revenue: number;
  /** 推定市場シェア (%) */
  marketShare: number;
}

/** ポジショニングマップのデータポイント */
export interface PositioningDataPoint {
  /** 企業名 */
  company: string;
  /** ティッカーシンボル */
  ticker: string;
  /** X 軸の値 */
  x: number;
  /** Y 軸の値 */
  y: number;
  /** バブルサイズ (時価総額等) */
  size: number;
}

/** ポジショニングマップデータ */
export interface PositioningMap {
  /** X 軸の指標名 */
  xAxisLabel: string;
  /** Y 軸の指標名 */
  yAxisLabel: string;
  /** データポイント配列 */
  points: PositioningDataPoint[];
}

/** ランキング結果 */
export interface CompanyRanking {
  /** ランキング指標名 */
  metric: string;
  /** ソート順 */
  order: "asc" | "desc";
  /** ランキングデータ */
  rankings: {
    rank: number;
    company: string;
    ticker: string;
    value: number | null;
  }[];
}

/** 比較用の企業データ */
export interface CompanyFinancialInput {
  /** ティッカーシンボル */
  ticker: string;
  /** 企業名 */
  name: string;
  /** 財務データ */
  financialData: FinancialData;
  /** 時価総額 */
  marketCap?: number | null;
  /** 現在株価 */
  stockPrice?: number | null;
}

// ---------------------------------------------------------------------------
// エラークラス
// ---------------------------------------------------------------------------

/** 競合分析固有のエラー */
export class CompetitiveAnalysisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CompetitiveAnalysisError";
  }
}

// ---------------------------------------------------------------------------
// 業種→ティッカー マッピング (日本主要企業)
// ---------------------------------------------------------------------------

/**
 * 業種ごとの主要企業ティッカーリスト
 * (Yahoo Finance の sector/industry 分類に基づく)
 */
const SECTOR_TICKERS: Record<string, string[]> = {
  // 自動車
  "自動車": [
    "7203.T", "7267.T", "7269.T", "7201.T", "7211.T",
    "7261.T", "7270.T", "7202.T",
  ],
  "Automobiles": [
    "7203.T", "7267.T", "7269.T", "7201.T", "7211.T",
    "7261.T", "7270.T", "7202.T",
  ],
  // 電機
  "電気機器": [
    "6758.T", "6861.T", "6501.T", "6503.T", "6702.T",
    "6752.T", "6954.T", "6762.T", "6594.T",
  ],
  "Electronics": [
    "6758.T", "6861.T", "6501.T", "6503.T", "6702.T",
    "6752.T", "6954.T", "6762.T", "6594.T",
  ],
  // 銀行
  "銀行": [
    "8306.T", "8316.T", "8411.T", "8308.T", "7186.T",
    "8309.T", "8354.T",
  ],
  // 商社
  "卸売業": [
    "8058.T", "8031.T", "8001.T", "8002.T", "8053.T",
    "8015.T", "8020.T",
  ],
  // 通信
  "情報・通信業": [
    "9432.T", "9433.T", "9434.T", "4689.T", "9984.T",
    "4307.T", "3774.T",
  ],
  // 小売
  "小売業": [
    "9983.T", "3382.T", "8267.T", "2651.T", "3088.T",
    "2782.T", "7532.T",
  ],
  // 医薬品
  "医薬品": [
    "4502.T", "4503.T", "4568.T", "4519.T", "4523.T",
    "4506.T", "4507.T",
  ],
  // 食品
  "食料品": [
    "2914.T", "2802.T", "2801.T", "2587.T", "2503.T",
    "2502.T", "2269.T",
  ],
  // 不動産
  "不動産業": [
    "8801.T", "8802.T", "3289.T", "8830.T", "3231.T",
    "8804.T",
  ],
  // 化学
  "化学": [
    "4063.T", "4005.T", "4188.T", "4021.T", "4042.T",
    "4183.T", "4631.T",
  ],
};

// ---------------------------------------------------------------------------
// 公開 API
// ---------------------------------------------------------------------------

/**
 * 同業他社を検索する
 *
 * 指定企業と同じ業種・業界に属する上場企業を Yahoo Finance から取得する。
 *
 * @param companyTicker - 対象企業のティッカー
 * @param sector        - 業種 (省略時は Yahoo Finance から自動取得)
 * @param maxResults    - 最大取得件数 (デフォルト 10)
 * @returns 競合企業リスト
 * @throws {CompetitiveAnalysisError} データ取得失敗時
 *
 * @example
 * ```ts
 * const competitors = await findCompetitors("7203.T");
 * competitors.forEach((c) => console.log(c.name, c.marketCap));
 * ```
 */
export async function findCompetitors(
  companyTicker: string,
  sector?: string,
  maxResults = 10
): Promise<CompetitorInfo[]> {
  try {
    // 対象企業の業種を取得
    let targetSector = sector;
    if (!targetSector) {
      const info = await getStockInfo(companyTicker);
      targetSector = info.sector || info.industry;
    }

    if (!targetSector) {
      throw new CompetitiveAnalysisError(
        `${companyTicker} の業種を特定できませんでした`
      );
    }

    // 業種に対応するティッカーリストを取得
    const candidateTickers = findTickersBySector(targetSector);

    // 対象企業自身を除外
    const normalizedTarget = companyTicker.toUpperCase();
    const filteredTickers = candidateTickers.filter(
      (t) => t.toUpperCase() !== normalizedTarget
    );

    if (filteredTickers.length === 0) {
      // マッピングにない場合は Yahoo Finance の業種情報から動的に探索
      return [];
    }

    // 各企業の情報を並列取得
    const results = await Promise.allSettled(
      filteredTickers.slice(0, maxResults + 5).map(async (ticker) => {
        const info = await getStockInfo(ticker);
        return {
          ticker,
          name: info.longName || info.shortName,
          sector: info.sector,
          industry: info.industry,
          marketCap: info.marketCap,
          trailingPE: info.trailingPE,
          priceToBook: info.priceToBook,
          dividendYield: info.dividendYield,
        } satisfies CompetitorInfo;
      })
    );

    return results
      .filter(
        (r): r is PromiseFulfilledResult<CompetitorInfo> =>
          r.status === "fulfilled"
      )
      .map((r) => r.value)
      .slice(0, maxResults);
  } catch (error) {
    if (error instanceof CompetitiveAnalysisError) throw error;
    throw new CompetitiveAnalysisError(
      `競合企業の検索に失敗しました: ${(error as Error).message}`
    );
  }
}

/**
 * 複数企業の財務データを比較する
 *
 * 主要な財務指標 (ROE, ROA, 営業利益率, D/E レシオなど) を横並びで比較する。
 *
 * @param companies - 比較対象企業の財務データ配列
 * @returns 指標ごとの比較結果配列
 * @throws {CompetitiveAnalysisError} 入力データ不正時
 *
 * @example
 * ```ts
 * const comparison = compareFinancials([companyA, companyB, companyC]);
 * comparison.forEach((c) => {
 *   console.log(`${c.metric}: 1位 ${c.values[0].company}`);
 * });
 * ```
 */
export function compareFinancials(
  companies: CompanyFinancialInput[]
): FinancialComparison[] {
  if (companies.length < 2) {
    throw new CompetitiveAnalysisError(
      "比較には最低 2 社のデータが必要です"
    );
  }

  /** 指標定義: [指標名, 説明, 計算関数, 降順か] */
  const metrics: [
    string,
    string,
    (c: CompanyFinancialInput) => number | null,
    boolean,
  ][] = [
    [
      "ROE (%)",
      "自己資本利益率 — 株主資本に対する利益効率",
      (c) => calculateROE(c.financialData.netIncome, c.financialData.netAssets),
      true,
    ],
    [
      "ROA (%)",
      "総資産利益率 — 資産活用の効率性",
      (c) => calculateROA(c.financialData.netIncome, c.financialData.totalAssets),
      true,
    ],
    [
      "営業利益率 (%)",
      "本業の収益力",
      (c) =>
        calculateOperatingMargin(
          c.financialData.operatingIncome,
          c.financialData.revenue
        ),
      true,
    ],
    [
      "純利益率 (%)",
      "最終的な利益効率",
      (c) =>
        calculateNetMargin(c.financialData.netIncome, c.financialData.revenue),
      true,
    ],
    [
      "D/Eレシオ (倍)",
      "負債資本倍率 — 低いほど安全",
      (c) =>
        calculateDebtToEquity(
          c.financialData.totalLiabilities,
          c.financialData.netAssets
        ),
      false, // 低いほうが良い
    ],
    [
      "流動比率 (%)",
      "短期の支払い能力",
      (c) =>
        calculateCurrentRatio(
          c.financialData.currentAssets,
          c.financialData.currentLiabilities
        ),
      true,
    ],
    [
      "売上高 (百万円)",
      "売上規模",
      (c) =>
        c.financialData.revenue !== null
          ? c.financialData.revenue / 1_000_000
          : null,
      true,
    ],
    [
      "時価総額 (億円)",
      "市場評価",
      (c) => (c.marketCap != null ? c.marketCap / 100_000_000 : null),
      true,
    ],
  ];

  return metrics.map(([metric, description, calcFn, descOrder]) => {
    const values = companies.map((c) => ({
      company: c.name,
      ticker: c.ticker,
      value: calcFn(c),
      rank: 0,
    }));

    // ランキング付け (null は最下位)
    const sorted = [...values]
      .filter((v) => v.value !== null)
      .sort((a, b) =>
        descOrder ? (b.value! - a.value!) : (a.value! - b.value!)
      );

    sorted.forEach((v, i) => (v.rank = i + 1));
    values.forEach((v) => {
      if (v.value === null) v.rank = values.length;
    });

    // 業界平均・中央値
    const validValues = values
      .map((v) => v.value)
      .filter((v): v is number => v !== null);

    const industryAverage =
      validValues.length > 0
        ? validValues.reduce((a, b) => a + b, 0) / validValues.length
        : null;

    const industryMedian =
      validValues.length > 0
        ? (() => {
            const s = [...validValues].sort((a, b) => a - b);
            const mid = Math.floor(s.length / 2);
            return s.length % 2 !== 0 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
          })()
        : null;

    return { metric, description, values, industryAverage, industryMedian };
  });
}

/**
 * 市場シェアを推定する
 *
 * 入力企業の売上高合計を市場規模とみなし、各社のシェアを算出する。
 *
 * @param companies - 比較対象企業の財務データ配列
 * @returns 市場シェア推定結果 (シェア降順)
 * @throws {CompetitiveAnalysisError} 入力データ不正時
 *
 * @example
 * ```ts
 * const shares = calculateMarketShare(companies);
 * shares.forEach((s) => console.log(`${s.company}: ${s.marketShare.toFixed(1)}%`));
 * ```
 */
export function calculateMarketShare(
  companies: CompanyFinancialInput[]
): MarketShareEstimate[] {
  if (companies.length === 0) {
    throw new CompetitiveAnalysisError("企業データが指定されていません");
  }

  const companiesWithRevenue = companies.filter(
    (c) => c.financialData.revenue !== null && c.financialData.revenue > 0
  );

  if (companiesWithRevenue.length === 0) {
    throw new CompetitiveAnalysisError(
      "売上高データを持つ企業がありません"
    );
  }

  const totalRevenue = companiesWithRevenue.reduce(
    (sum, c) => sum + (c.financialData.revenue ?? 0),
    0
  );

  return companiesWithRevenue
    .map((c) => ({
      company: c.name,
      ticker: c.ticker,
      revenue: c.financialData.revenue!,
      marketShare: (c.financialData.revenue! / totalRevenue) * 100,
    }))
    .sort((a, b) => b.marketShare - a.marketShare);
}

/**
 * ポジショニングマップのデータを生成する
 *
 * 2 つの指標を軸にして各企業をマッピングする。
 * バブルサイズには時価総額を使用する。
 *
 * @param companies - 比較対象企業配列
 * @param xAxis     - X 軸の指標名
 * @param yAxis     - Y 軸の指標名
 * @returns ポジショニングマップデータ
 *
 * @example
 * ```ts
 * const map = generatePositioningMap(companies, "ROE", "営業利益率");
 * map.points.forEach((p) => console.log(`${p.company}: (${p.x}, ${p.y})`));
 * ```
 */
export function generatePositioningMap(
  companies: CompanyFinancialInput[],
  xAxis: string,
  yAxis: string
): PositioningMap {
  const getMetricValue = (
    c: CompanyFinancialInput,
    metric: string
  ): number | null => {
    const fd = c.financialData;
    const metricMap: Record<string, () => number | null> = {
      ROE: () => calculateROE(fd.netIncome, fd.netAssets),
      ROA: () => calculateROA(fd.netIncome, fd.totalAssets),
      "営業利益率": () =>
        calculateOperatingMargin(fd.operatingIncome, fd.revenue),
      "純利益率": () => calculateNetMargin(fd.netIncome, fd.revenue),
      "D/Eレシオ": () =>
        calculateDebtToEquity(fd.totalLiabilities, fd.netAssets),
      "流動比率": () =>
        calculateCurrentRatio(fd.currentAssets, fd.currentLiabilities),
      "売上高": () => fd.revenue,
      "時価総額": () => c.marketCap ?? null,
      PER: () =>
        c.stockPrice != null && fd.eps != null && fd.eps !== 0
          ? c.stockPrice / fd.eps
          : null,
      PBR: () =>
        c.stockPrice != null &&
        fd.netAssets != null &&
        fd.sharesOutstanding != null &&
        fd.sharesOutstanding !== 0
          ? c.stockPrice / (fd.netAssets / fd.sharesOutstanding)
          : null,
      "配当利回り": () => {
        if (
          fd.dividendPerShare != null &&
          c.stockPrice != null &&
          c.stockPrice > 0
        ) {
          return (fd.dividendPerShare / c.stockPrice) * 100;
        }
        return null;
      },
    };

    const fn = metricMap[metric];
    return fn ? fn() : null;
  };

  const points: PositioningDataPoint[] = companies
    .map((c) => {
      const x = getMetricValue(c, xAxis);
      const y = getMetricValue(c, yAxis);
      if (x === null || y === null) return null;

      return {
        company: c.name,
        ticker: c.ticker,
        x,
        y,
        size: c.marketCap ?? 0,
      };
    })
    .filter((p): p is PositioningDataPoint => p !== null);

  return {
    xAxisLabel: xAxis,
    yAxisLabel: yAxis,
    points,
  };
}

/**
 * 指定した指標で企業をランキングする
 *
 * @param companies - 比較対象企業配列
 * @param metric    - ランキング指標名
 * @param order     - ソート順 (デフォルト "desc" — 大きい順)
 * @returns ランキング結果
 *
 * @example
 * ```ts
 * const ranking = rankCompanies(companies, "ROE");
 * console.log(`1位: ${ranking.rankings[0].company}`);
 * ```
 */
export function rankCompanies(
  companies: CompanyFinancialInput[],
  metric: string,
  order: "asc" | "desc" = "desc"
): CompanyRanking {
  const getMetricValue = (c: CompanyFinancialInput): number | null => {
    const fd = c.financialData;
    const metricMap: Record<string, () => number | null> = {
      ROE: () => calculateROE(fd.netIncome, fd.netAssets),
      ROA: () => calculateROA(fd.netIncome, fd.totalAssets),
      "営業利益率": () =>
        calculateOperatingMargin(fd.operatingIncome, fd.revenue),
      "純利益率": () => calculateNetMargin(fd.netIncome, fd.revenue),
      "D/Eレシオ": () =>
        calculateDebtToEquity(fd.totalLiabilities, fd.netAssets),
      "流動比率": () =>
        calculateCurrentRatio(fd.currentAssets, fd.currentLiabilities),
      "売上高": () => fd.revenue,
      "時価総額": () => c.marketCap ?? null,
      "純利益": () => fd.netIncome,
      "営業利益": () => fd.operatingIncome,
    };
    const fn = metricMap[metric];
    return fn ? fn() : null;
  };

  const entries = companies.map((c) => ({
    company: c.name,
    ticker: c.ticker,
    value: getMetricValue(c),
  }));

  // null を末尾に配置してソート
  entries.sort((a, b) => {
    if (a.value === null && b.value === null) return 0;
    if (a.value === null) return 1;
    if (b.value === null) return -1;
    return order === "desc" ? b.value - a.value : a.value - b.value;
  });

  return {
    metric,
    order,
    rankings: entries.map((e, i) => ({
      rank: i + 1,
      ...e,
    })),
  };
}

// ---------------------------------------------------------------------------
// 内部ヘルパー
// ---------------------------------------------------------------------------

/**
 * 業種名からティッカーリストを検索する
 */
function findTickersBySector(sector: string): string[] {
  // 完全一致
  if (SECTOR_TICKERS[sector]) {
    return SECTOR_TICKERS[sector];
  }

  // 部分一致検索
  for (const [key, tickers] of Object.entries(SECTOR_TICKERS)) {
    if (
      key.includes(sector) ||
      sector.includes(key) ||
      key.toLowerCase().includes(sector.toLowerCase())
    ) {
      return tickers;
    }
  }

  return [];
}
