/**
 * 財務指標計算サービス
 *
 * 企業の財務データから各種経営指標を算出し、
 * 総合的な財務健全性評価やサマリーを生成する。
 */

import type { FinancialData } from "./edinet";

// ---------------------------------------------------------------------------
// 型定義
// ---------------------------------------------------------------------------

/** 財務健全性の評価ランク */
export type HealthGrade = "A" | "B" | "C" | "D" | "E";

/** 財務健全性評価結果 */
export interface FinancialHealthAssessment {
  /** 総合グレード */
  grade: HealthGrade;
  /** 総合スコア (0-100) */
  score: number;
  /** 収益性スコア (0-100) */
  profitabilityScore: number;
  /** 安全性スコア (0-100) */
  safetyScore: number;
  /** 効率性スコア (0-100) */
  efficiencyScore: number;
  /** 成長性スコア (0-100) */
  growthScore: number;
  /** アルトマン Z スコア */
  zScore: number | null;
  /** 判定コメント */
  comments: string[];
}

/** 財務指標サマリー */
export interface FinancialSummary {
  /** 企業名 */
  companyName: string;
  /** 会計年度 */
  fiscalYear: string;
  /** 収益性指標 */
  profitability: {
    roe: number | null;
    roa: number | null;
    operatingMargin: number | null;
    netMargin: number | null;
  };
  /** バリュエーション指標 */
  valuation: {
    per: number | null;
    pbr: number | null;
  };
  /** 安全性指標 */
  safety: {
    debtToEquity: number | null;
    currentRatio: number | null;
    equityRatio: number | null;
  };
  /** 成長性指標 */
  growth: {
    revenueGrowthYoY: number | null;
    netIncomeGrowthYoY: number | null;
    revenueCAGR: number | null;
  };
  /** 総合評価 */
  healthAssessment: FinancialHealthAssessment;
}

// ---------------------------------------------------------------------------
// 収益性指標
// ---------------------------------------------------------------------------

/**
 * ROE (自己資本利益率) を計算する
 *
 * ROE = 当期純利益 / 純資産 * 100
 *
 * @param netIncome - 当期純利益
 * @param netAssets - 純資産 (自己資本)
 * @returns ROE (%) または null
 *
 * @example
 * ```ts
 * const roe = calculateROE(5000000000, 100000000000);
 * // => 5.0 (%)
 * ```
 */
export function calculateROE(
  netIncome: number | null,
  netAssets: number | null
): number | null {
  if (netIncome === null || netAssets === null || netAssets === 0) return null;
  return (netIncome / netAssets) * 100;
}

/**
 * ROA (総資産利益率) を計算する
 *
 * ROA = 当期純利益 / 総資産 * 100
 *
 * @param netIncome  - 当期純利益
 * @param totalAssets - 総資産
 * @returns ROA (%) または null
 */
export function calculateROA(
  netIncome: number | null,
  totalAssets: number | null
): number | null {
  if (netIncome === null || totalAssets === null || totalAssets === 0) return null;
  return (netIncome / totalAssets) * 100;
}

/**
 * PER (株価収益率) を計算する
 *
 * PER = 株価 / EPS
 *
 * @param stockPrice - 現在の株価
 * @param eps        - 1株当たり利益
 * @returns PER (倍) または null
 */
export function calculatePER(
  stockPrice: number | null,
  eps: number | null
): number | null {
  if (stockPrice === null || eps === null || eps === 0) return null;
  return stockPrice / eps;
}

/**
 * PBR (株価純資産倍率) を計算する
 *
 * PBR = 株価 / (純資産 / 発行済株式数)
 *
 * @param stockPrice       - 現在の株価
 * @param netAssets         - 純資産
 * @param sharesOutstanding - 発行済株式数
 * @returns PBR (倍) または null
 */
export function calculatePBR(
  stockPrice: number | null,
  netAssets: number | null,
  sharesOutstanding: number | null
): number | null {
  if (
    stockPrice === null ||
    netAssets === null ||
    sharesOutstanding === null ||
    sharesOutstanding === 0
  )
    return null;
  const bps = netAssets / sharesOutstanding;
  if (bps === 0) return null;
  return stockPrice / bps;
}

// ---------------------------------------------------------------------------
// 利益率
// ---------------------------------------------------------------------------

/**
 * 営業利益率を計算する
 *
 * 営業利益率 = 営業利益 / 売上高 * 100
 *
 * @param operatingIncome - 営業利益
 * @param revenue         - 売上高
 * @returns 営業利益率 (%) または null
 */
export function calculateOperatingMargin(
  operatingIncome: number | null,
  revenue: number | null
): number | null {
  if (operatingIncome === null || revenue === null || revenue === 0) return null;
  return (operatingIncome / revenue) * 100;
}

/**
 * 当期純利益率を計算する
 *
 * 純利益率 = 当期純利益 / 売上高 * 100
 *
 * @param netIncome - 当期純利益
 * @param revenue   - 売上高
 * @returns 純利益率 (%) または null
 */
export function calculateNetMargin(
  netIncome: number | null,
  revenue: number | null
): number | null {
  if (netIncome === null || revenue === null || revenue === 0) return null;
  return (netIncome / revenue) * 100;
}

// ---------------------------------------------------------------------------
// 安全性指標
// ---------------------------------------------------------------------------

/**
 * D/E レシオ (負債資本倍率) を計算する
 *
 * D/E = 負債合計 / 純資産
 *
 * @param totalLiabilities - 負債合計
 * @param netAssets         - 純資産
 * @returns D/E レシオ (倍) または null
 */
export function calculateDebtToEquity(
  totalLiabilities: number | null,
  netAssets: number | null
): number | null {
  if (totalLiabilities === null || netAssets === null || netAssets === 0) return null;
  return totalLiabilities / netAssets;
}

/**
 * 流動比率を計算する
 *
 * 流動比率 = 流動資産 / 流動負債 * 100
 *
 * @param currentAssets      - 流動資産
 * @param currentLiabilities - 流動負債
 * @returns 流動比率 (%) または null
 */
export function calculateCurrentRatio(
  currentAssets: number | null,
  currentLiabilities: number | null
): number | null {
  if (
    currentAssets === null ||
    currentLiabilities === null ||
    currentLiabilities === 0
  )
    return null;
  return (currentAssets / currentLiabilities) * 100;
}

// ---------------------------------------------------------------------------
// 成長性指標
// ---------------------------------------------------------------------------

/**
 * 前年比成長率 (YoY Growth) を計算する
 *
 * YoY = (当年値 - 前年値) / |前年値| * 100
 *
 * @param currentValue  - 当年の値
 * @param previousValue - 前年の値
 * @returns 前年比成長率 (%) または null
 *
 * @example
 * ```ts
 * const growth = calculateYoYGrowth(1200, 1000);
 * // => 20.0 (%)
 * ```
 */
export function calculateYoYGrowth(
  currentValue: number | null,
  previousValue: number | null
): number | null {
  if (currentValue === null || previousValue === null || previousValue === 0) return null;
  return ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
}

/**
 * CAGR (年平均成長率) を計算する
 *
 * CAGR = ((終了値 / 開始値) ^ (1 / 年数) - 1) * 100
 *
 * @param startValue - 開始年の値
 * @param endValue   - 終了年の値
 * @param years      - 年数
 * @returns CAGR (%) または null
 *
 * @example
 * ```ts
 * const cagr = calculateCAGR(1000, 1610, 5);
 * // => 10.0 (%)
 * ```
 */
export function calculateCAGR(
  startValue: number | null,
  endValue: number | null,
  years: number
): number | null {
  if (
    startValue === null ||
    endValue === null ||
    startValue <= 0 ||
    endValue <= 0 ||
    years <= 0
  )
    return null;
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100;
}

// ---------------------------------------------------------------------------
// リスク評価
// ---------------------------------------------------------------------------

/**
 * アルトマン Z スコアを計算する (倒産リスク指標)
 *
 * Z = 1.2*X1 + 1.4*X2 + 3.3*X3 + 0.6*X4 + 1.0*X5
 *
 * - X1 = 運転資本 / 総資産
 * - X2 = 利益剰余金 / 総資産 (ここでは純利益 / 総資産で代替)
 * - X3 = EBIT / 総資産 (ここでは営業利益 / 総資産で代替)
 * - X4 = 時価総額 / 負債合計
 * - X5 = 売上高 / 総資産
 *
 * 判定基準:
 * - Z > 2.99: 安全圏
 * - 1.81 < Z <= 2.99: グレーゾーン
 * - Z <= 1.81: 危険圏
 *
 * @param data      - 財務データ
 * @param marketCap - 時価総額 (オプション)
 * @returns Z スコア または null
 */
export function calculateZScore(
  data: FinancialData,
  marketCap?: number | null
): number | null {
  const {
    totalAssets,
    currentAssets,
    currentLiabilities,
    netIncome,
    operatingIncome,
    totalLiabilities,
    revenue,
  } = data;

  if (
    totalAssets === null ||
    totalAssets === 0 ||
    currentAssets === null ||
    currentLiabilities === null ||
    totalLiabilities === null ||
    totalLiabilities === 0 ||
    revenue === null
  )
    return null;

  const workingCapital = currentAssets - currentLiabilities;
  const x1 = workingCapital / totalAssets;
  const x2 = (netIncome ?? 0) / totalAssets;
  const x3 = (operatingIncome ?? 0) / totalAssets;
  const x4 = marketCap != null ? marketCap / totalLiabilities : 0;
  const x5 = revenue / totalAssets;

  return 1.2 * x1 + 1.4 * x2 + 3.3 * x3 + 0.6 * x4 + 1.0 * x5;
}

// ---------------------------------------------------------------------------
// 総合評価
// ---------------------------------------------------------------------------

/**
 * 財務健全性の総合評価を行う
 *
 * 収益性・安全性・効率性・成長性の 4 軸で評価し、
 * A (極めて良好) 〜 E (要注意) の 5 段階グレードを判定する。
 *
 * @param current   - 当年度の財務データ
 * @param previous  - 前年度の財務データ (オプション)
 * @param marketCap - 時価総額 (オプション)
 * @returns 財務健全性評価結果
 *
 * @example
 * ```ts
 * const health = analyzeFinancialHealth(currentData, previousData, 5000000000000);
 * console.log(`評価: ${health.grade} (${health.score}点)`);
 * ```
 */
export function analyzeFinancialHealth(
  current: FinancialData,
  previous?: FinancialData | null,
  marketCap?: number | null
): FinancialHealthAssessment {
  const comments: string[] = [];

  // --- 収益性評価 (0-100) ---
  let profitabilityScore = 50; // ベース

  const roe = calculateROE(current.netIncome, current.netAssets);
  if (roe !== null) {
    if (roe >= 15) {
      profitabilityScore += 20;
      comments.push(`ROE ${roe.toFixed(1)}%: 高収益体質`);
    } else if (roe >= 8) {
      profitabilityScore += 10;
      comments.push(`ROE ${roe.toFixed(1)}%: 良好な収益性`);
    } else if (roe >= 0) {
      profitabilityScore += 0;
      comments.push(`ROE ${roe.toFixed(1)}%: 標準的`);
    } else {
      profitabilityScore -= 20;
      comments.push(`ROE ${roe.toFixed(1)}%: 赤字 — 収益改善が急務`);
    }
  }

  const operatingMargin = calculateOperatingMargin(
    current.operatingIncome,
    current.revenue
  );
  if (operatingMargin !== null) {
    if (operatingMargin >= 15) {
      profitabilityScore += 15;
      comments.push(`営業利益率 ${operatingMargin.toFixed(1)}%: 高い利益創出力`);
    } else if (operatingMargin >= 5) {
      profitabilityScore += 5;
    } else if (operatingMargin < 0) {
      profitabilityScore -= 15;
      comments.push(`営業利益率 ${operatingMargin.toFixed(1)}%: 営業赤字`);
    }
  }

  const roa = calculateROA(current.netIncome, current.totalAssets);
  if (roa !== null) {
    if (roa >= 5) profitabilityScore += 10;
    else if (roa >= 2) profitabilityScore += 5;
    else if (roa < 0) profitabilityScore -= 10;
  }

  profitabilityScore = clamp(profitabilityScore, 0, 100);

  // --- 安全性評価 (0-100) ---
  let safetyScore = 50;

  const debtToEquity = calculateDebtToEquity(
    current.totalLiabilities,
    current.netAssets
  );
  if (debtToEquity !== null) {
    if (debtToEquity < 0.5) {
      safetyScore += 20;
      comments.push(`D/Eレシオ ${debtToEquity.toFixed(2)}倍: 財務基盤が非常に堅固`);
    } else if (debtToEquity < 1.0) {
      safetyScore += 10;
    } else if (debtToEquity > 2.0) {
      safetyScore -= 15;
      comments.push(`D/Eレシオ ${debtToEquity.toFixed(2)}倍: 負債比率が高い`);
    }
  }

  const currentRatio = calculateCurrentRatio(
    current.currentAssets,
    current.currentLiabilities
  );
  if (currentRatio !== null) {
    if (currentRatio >= 200) {
      safetyScore += 15;
    } else if (currentRatio >= 150) {
      safetyScore += 10;
    } else if (currentRatio < 100) {
      safetyScore -= 15;
      comments.push(`流動比率 ${currentRatio.toFixed(0)}%: 短期的な資金繰りに注意`);
    }
  }

  if (current.equityRatio !== null) {
    if (current.equityRatio >= 50) safetyScore += 10;
    else if (current.equityRatio < 20) safetyScore -= 10;
  }

  const zScore = calculateZScore(current, marketCap);
  if (zScore !== null) {
    if (zScore > 2.99) {
      safetyScore += 5;
      comments.push(`Zスコア ${zScore.toFixed(2)}: 倒産リスクは極めて低い`);
    } else if (zScore <= 1.81) {
      safetyScore -= 20;
      comments.push(`Zスコア ${zScore.toFixed(2)}: 倒産リスクが高い水準 (危険圏)`);
    } else {
      comments.push(`Zスコア ${zScore.toFixed(2)}: グレーゾーン — 注意が必要`);
    }
  }

  safetyScore = clamp(safetyScore, 0, 100);

  // --- 効率性評価 (0-100) ---
  let efficiencyScore = 50;

  if (current.totalAssets !== null && current.revenue !== null && current.totalAssets > 0) {
    const assetTurnover = current.revenue / current.totalAssets;
    if (assetTurnover >= 1.0) efficiencyScore += 15;
    else if (assetTurnover >= 0.5) efficiencyScore += 5;
    else efficiencyScore -= 5;
  }

  if (
    current.operatingCashFlow !== null &&
    current.netIncome !== null &&
    current.netIncome > 0
  ) {
    const cashFlowQuality = current.operatingCashFlow / current.netIncome;
    if (cashFlowQuality >= 1.0) {
      efficiencyScore += 15;
      comments.push("営業 CF が純利益を上回る: 利益の質が高い");
    } else if (cashFlowQuality < 0) {
      efficiencyScore -= 15;
      comments.push("営業 CF がマイナス: キャッシュフロー経営に課題");
    }
  }

  efficiencyScore = clamp(efficiencyScore, 0, 100);

  // --- 成長性評価 (0-100) ---
  let growthScore = 50;

  if (previous) {
    const revenueGrowth = calculateYoYGrowth(current.revenue, previous.revenue);
    if (revenueGrowth !== null) {
      if (revenueGrowth >= 20) {
        growthScore += 25;
        comments.push(`売上成長率 ${revenueGrowth.toFixed(1)}%: 高成長`);
      } else if (revenueGrowth >= 5) {
        growthScore += 10;
      } else if (revenueGrowth < -5) {
        growthScore -= 15;
        comments.push(`売上成長率 ${revenueGrowth.toFixed(1)}%: 減収`);
      }
    }

    const incomeGrowth = calculateYoYGrowth(current.netIncome, previous.netIncome);
    if (incomeGrowth !== null) {
      if (incomeGrowth >= 20) growthScore += 15;
      else if (incomeGrowth >= 5) growthScore += 5;
      else if (incomeGrowth < -10) growthScore -= 15;
    }
  } else {
    comments.push("前年度データなし: 成長性評価は暫定");
  }

  growthScore = clamp(growthScore, 0, 100);

  // --- 総合スコア ---
  const totalScore = Math.round(
    profitabilityScore * 0.3 +
      safetyScore * 0.25 +
      efficiencyScore * 0.2 +
      growthScore * 0.25
  );

  const grade = scoreToGrade(totalScore);

  return {
    grade,
    score: totalScore,
    profitabilityScore,
    safetyScore,
    efficiencyScore,
    growthScore,
    zScore,
    comments,
  };
}

// ---------------------------------------------------------------------------
// サマリー生成
// ---------------------------------------------------------------------------

/**
 * 財務指標のサマリーを生成する
 *
 * 全主要指標を計算し、健全性評価とともにまとめて返す。
 *
 * @param current    - 当年度の財務データ
 * @param previous   - 前年度の財務データ (オプション)
 * @param historical - 複数年度の財務データ配列 (CAGR 計算用、オプション)
 * @param marketCap  - 時価総額 (オプション)
 * @param stockPrice - 現在の株価 (オプション)
 * @returns 財務指標サマリー
 *
 * @example
 * ```ts
 * const summary = generateFinancialSummary(
 *   currentYear, previousYear, allYears, 5000000000000, 2500
 * );
 * console.log(`総合評価: ${summary.healthAssessment.grade}`);
 * ```
 */
export function generateFinancialSummary(
  current: FinancialData,
  previous?: FinancialData | null,
  historical?: FinancialData[] | null,
  marketCap?: number | null,
  stockPrice?: number | null
): FinancialSummary {
  // 収益性
  const roe = calculateROE(current.netIncome, current.netAssets);
  const roa = calculateROA(current.netIncome, current.totalAssets);
  const operatingMargin = calculateOperatingMargin(
    current.operatingIncome,
    current.revenue
  );
  const netMargin = calculateNetMargin(current.netIncome, current.revenue);

  // バリュエーション
  const per = stockPrice != null ? calculatePER(stockPrice, current.eps) : null;
  const pbr =
    stockPrice != null
      ? calculatePBR(stockPrice, current.netAssets, current.sharesOutstanding)
      : null;

  // 安全性
  const debtToEquity = calculateDebtToEquity(
    current.totalLiabilities,
    current.netAssets
  );
  const currentRatio = calculateCurrentRatio(
    current.currentAssets,
    current.currentLiabilities
  );

  // 成長性
  const revenueGrowthYoY = previous
    ? calculateYoYGrowth(current.revenue, previous.revenue)
    : null;
  const netIncomeGrowthYoY = previous
    ? calculateYoYGrowth(current.netIncome, previous.netIncome)
    : null;

  let revenueCAGR: number | null = null;
  if (historical && historical.length >= 2) {
    const oldest = historical[historical.length - 1];
    const years = historical.length - 1;
    revenueCAGR = calculateCAGR(oldest.revenue, current.revenue, years);
  }

  // 総合評価
  const healthAssessment = analyzeFinancialHealth(current, previous, marketCap);

  return {
    companyName: current.companyName,
    fiscalYear: current.fiscalYear,
    profitability: { roe, roa, operatingMargin, netMargin },
    valuation: { per, pbr },
    safety: {
      debtToEquity,
      currentRatio,
      equityRatio: current.equityRatio,
    },
    growth: { revenueGrowthYoY, netIncomeGrowthYoY, revenueCAGR },
    healthAssessment,
  };
}

// ---------------------------------------------------------------------------
// ヘルパー
// ---------------------------------------------------------------------------

/**
 * 値を指定範囲にクランプする
 */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * スコアからグレードへ変換する
 */
function scoreToGrade(score: number): HealthGrade {
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 35) return "D";
  return "E";
}
