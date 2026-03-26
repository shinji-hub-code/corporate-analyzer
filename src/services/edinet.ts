/**
 * EDINET API クライアント
 *
 * 金融庁の EDINET API (v2) から有価証券報告書・決算短信等の開示書類を取得し、
 * XBRL データをパースして財務情報を抽出するサービス。
 *
 * @see https://disclosure2.edinet-fsa.go.jp/weee0010.aspx
 */

import { XMLParser } from "fast-xml-parser";

// ---------------------------------------------------------------------------
// 型定義
// ---------------------------------------------------------------------------

/** EDINET 書類一覧 API のレスポンス */
export interface EdinetDocumentListResponse {
  metadata: {
    title: string;
    parameter: {
      date: string;
      type: string;
    };
    resultset: {
      count: number;
    };
    processDateTime: string;
    status: string;
    message: string;
  };
  results: EdinetDocument[];
}

/** EDINET 書類情報 */
export interface EdinetDocument {
  seqNumber: number;
  docID: string;
  edinetCode: string;
  secCode: string | null;
  JCN: string | null;
  filerName: string;
  fundCode: string | null;
  ordinanceCode: string;
  formCode: string;
  docTypeCode: string;
  periodStart: string | null;
  periodEnd: string | null;
  submitDateTime: string;
  docDescription: string;
  issuerEdinetCode: string | null;
  subjectEdinetCode: string | null;
  subsidiaryEdinetCode: string | null;
  currentReportReason: string | null;
  parentDocID: string | null;
  opeDateTime: string | null;
  withdrawalStatus: string;
  docInfoEditStatus: string;
  disclosureStatus: string;
  xbrlFlag: string;
  pdfFlag: string;
  attachDocFlag: string;
  englishDocFlag: string;
  csvFlag: string;
  legalStatus: string;
}

/** 財務データ (XBRL パース結果) */
export interface FinancialData {
  edinetCode: string;
  companyName: string;
  fiscalYear: string;
  periodEnd: string;
  /** 売上高 */
  revenue: number | null;
  /** 営業利益 */
  operatingIncome: number | null;
  /** 経常利益 */
  ordinaryIncome: number | null;
  /** 当期純利益 */
  netIncome: number | null;
  /** 総資産 */
  totalAssets: number | null;
  /** 純資産 */
  netAssets: number | null;
  /** 負債合計 */
  totalLiabilities: number | null;
  /** 流動資産 */
  currentAssets: number | null;
  /** 流動負債 */
  currentLiabilities: number | null;
  /** 自己資本比率 (%) */
  equityRatio: number | null;
  /** 発行済株式数 */
  sharesOutstanding: number | null;
  /** 一株当たり利益 (EPS) */
  eps: number | null;
  /** 一株当たり配当 */
  dividendPerShare: number | null;
  /** 営業キャッシュフロー */
  operatingCashFlow: number | null;
  /** 投資キャッシュフロー */
  investingCashFlow: number | null;
  /** 財務キャッシュフロー */
  financingCashFlow: number | null;
}

/** 企業検索結果 */
export interface CompanySearchResult {
  edinetCode: string;
  filerName: string;
  secCode: string | null;
  docCount: number;
  latestSubmitDate: string;
}

// ---------------------------------------------------------------------------
// 設定
// ---------------------------------------------------------------------------

const EDINET_API_BASE = "https://api.edinet-fsa.go.jp/api/v2";
const API_KEY = process.env.EDINET_API_KEY ?? "";

/** レート制限: リクエスト間の最小間隔 (ms) */
const RATE_LIMIT_INTERVAL_MS = 1000;

/** リトライ回数上限 */
const MAX_RETRIES = 3;

/** リトライ待機 (ms) */
const RETRY_BASE_DELAY_MS = 2000;

// ---------------------------------------------------------------------------
// 内部ユーティリティ
// ---------------------------------------------------------------------------

let lastRequestTime = 0;

/**
 * レート制限を考慮して待機する
 */
async function waitForRateLimit(): Promise<void> {
  const now = Date.now();
  const elapsed = now - lastRequestTime;
  if (elapsed < RATE_LIMIT_INTERVAL_MS) {
    await new Promise((resolve) =>
      setTimeout(resolve, RATE_LIMIT_INTERVAL_MS - elapsed)
    );
  }
  lastRequestTime = Date.now();
}

/**
 * 指数バックオフ付きリトライで fetch を実行する
 */
async function fetchWithRetry(
  url: string,
  init?: RequestInit,
  retries = MAX_RETRIES
): Promise<Response> {
  await waitForRateLimit();

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, init);

      // 429 Too Many Requests — リトライ
      if (res.status === 429 && attempt < retries) {
        const delay = RETRY_BASE_DELAY_MS * 2 ** attempt;
        console.warn(
          `[EDINET] レート制限に到達。${delay}ms 後にリトライします (${attempt + 1}/${retries})`
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      if (!res.ok) {
        throw new EdinetApiError(
          `EDINET API エラー: ${res.status} ${res.statusText}`,
          res.status
        );
      }

      return res;
    } catch (error) {
      if (error instanceof EdinetApiError) throw error;
      if (attempt === retries) {
        throw new EdinetApiError(
          `EDINET API へのリクエストに失敗しました: ${(error as Error).message}`,
          0
        );
      }
      const delay = RETRY_BASE_DELAY_MS * 2 ** attempt;
      console.warn(
        `[EDINET] リクエスト失敗。${delay}ms 後にリトライします (${attempt + 1}/${retries})`
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  // 到達しないはずだが型安全のため
  throw new EdinetApiError("リトライ上限に達しました", 0);
}

// ---------------------------------------------------------------------------
// エラークラス
// ---------------------------------------------------------------------------

/** EDINET API 固有のエラー */
export class EdinetApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "EdinetApiError";
  }
}

// ---------------------------------------------------------------------------
// XBRL パース
// ---------------------------------------------------------------------------

/**
 * XBRL タグ名と FinancialData フィールドのマッピング
 * (IFRS / 日本基準の主要タグを網羅)
 */
const XBRL_TAG_MAP: Record<string, keyof FinancialData> = {
  // 売上高
  "jppfs_cor:NetSales": "revenue",
  "jppfs_cor:Revenue": "revenue",
  "ifrs-full:Revenue": "revenue",
  // 営業利益
  "jppfs_cor:OperatingIncome": "operatingIncome",
  "ifrs-full:ProfitLossFromOperatingActivities": "operatingIncome",
  // 経常利益
  "jppfs_cor:OrdinaryIncome": "ordinaryIncome",
  // 当期純利益
  "jppfs_cor:ProfitLoss": "netIncome",
  "ifrs-full:ProfitLossAttributableToOwnersOfParent": "netIncome",
  // 総資産
  "jppfs_cor:TotalAssets": "totalAssets",
  "ifrs-full:Assets": "totalAssets",
  // 純資産
  "jppfs_cor:NetAssets": "netAssets",
  "ifrs-full:Equity": "netAssets",
  // 負債合計
  "jppfs_cor:TotalLiabilities": "totalLiabilities",
  "ifrs-full:Liabilities": "totalLiabilities",
  // 流動資産
  "jppfs_cor:CurrentAssets": "currentAssets",
  "ifrs-full:CurrentAssets": "currentAssets",
  // 流動負債
  "jppfs_cor:CurrentLiabilities": "currentLiabilities",
  "ifrs-full:CurrentLiabilities": "currentLiabilities",
  // 自己資本比率
  "jppfs_cor:EquityToAssetRatio": "equityRatio",
  // 発行済株式数
  "jppfs_cor:TotalNumberOfIssuedShares": "sharesOutstanding",
  // EPS
  "jppfs_cor:BasicEarningsLossPerShare": "eps",
  "ifrs-full:BasicEarningsLossPerShare": "eps",
  // 配当
  "jppfs_cor:DividendPerShare": "dividendPerShare",
  // キャッシュフロー
  "jppfs_cor:NetCashProvidedByUsedInOperatingActivities": "operatingCashFlow",
  "jppfs_cor:NetCashProvidedByUsedInInvestingActivities": "investingCashFlow",
  "jppfs_cor:NetCashProvidedByUsedInFinancingActivities": "financingCashFlow",
};

/**
 * XBRL テキストから財務データを抽出する
 *
 * @param xbrlContent - XBRL (XML) 文字列
 * @param edinetCode  - EDINET コード
 * @returns 抽出された財務データ
 */
function parseXbrl(xbrlContent: string, edinetCode: string): FinancialData {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    removeNSPrefix: false,
  });

  const parsed = parser.parse(xbrlContent);
  const data: FinancialData = {
    edinetCode,
    companyName: "",
    fiscalYear: "",
    periodEnd: "",
    revenue: null,
    operatingIncome: null,
    ordinaryIncome: null,
    netIncome: null,
    totalAssets: null,
    netAssets: null,
    totalLiabilities: null,
    currentAssets: null,
    currentLiabilities: null,
    equityRatio: null,
    sharesOutstanding: null,
    eps: null,
    dividendPerShare: null,
    operatingCashFlow: null,
    investingCashFlow: null,
    financingCashFlow: null,
  };

  /**
   * 再帰的にオブジェクトを走査し、マッピング済みのタグから値を取得する
   */
  function traverse(obj: unknown, path = ""): void {
    if (obj === null || obj === undefined) return;
    if (typeof obj !== "object") return;

    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
      const fullKey = path ? `${path}:${key}` : key;

      // マッピングに一致するタグを検索
      for (const [tag, field] of Object.entries(XBRL_TAG_MAP)) {
        if (key === tag || key.endsWith(`:${tag.split(":")[1]}`)) {
          const numericValue =
            typeof value === "object" && value !== null
              ? parseFloat(String((value as Record<string, unknown>)["#text"] ?? ""))
              : parseFloat(String(value));

          if (!isNaN(numericValue) && data[field] === null) {
            (data as Record<string, unknown>)[field] = numericValue;
          }
        }
      }

      if (typeof value === "object" && value !== null) {
        traverse(value, fullKey);
      }
    }
  }

  traverse(parsed);
  return data;
}

// ---------------------------------------------------------------------------
// 公開 API
// ---------------------------------------------------------------------------

/**
 * 指定日の書類一覧を取得する
 *
 * @param date - 対象日 (YYYY-MM-DD 形式)
 * @param type - 書類種別 (1: 有報, 2: 全書類。デフォルト 2)
 * @returns 書類一覧レスポンス
 * @throws {EdinetApiError} API 通信エラー時
 *
 * @example
 * ```ts
 * const list = await getDocumentList("2024-03-31");
 * console.log(`${list.metadata.resultset.count} 件の書類が見つかりました`);
 * ```
 */
export async function getDocumentList(
  date: string,
  type: "1" | "2" = "2"
): Promise<EdinetDocumentListResponse> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new EdinetApiError(
      `日付形式が不正です。YYYY-MM-DD 形式で指定してください: ${date}`,
      400
    );
  }

  const url = new URL(`${EDINET_API_BASE}/documents.json`);
  url.searchParams.set("date", date);
  url.searchParams.set("type", type);
  if (API_KEY) {
    url.searchParams.set("Subscription-Key", API_KEY);
  }

  const res = await fetchWithRetry(url.toString());
  const json = (await res.json()) as EdinetDocumentListResponse;

  if (json.metadata.status !== "200") {
    throw new EdinetApiError(
      `EDINET API エラー: ${json.metadata.message}`,
      parseInt(json.metadata.status, 10)
    );
  }

  return json;
}

/**
 * 書類 ID を指定して書類データ (ZIP / PDF / XBRL) を取得する
 *
 * @param docId - 書類管理番号
 * @param type  - 取得形式 (1: ZIP, 2: PDF, 3: 代替書類 PDF, 4: 英文書類 ZIP, 5: CSV)
 * @returns 書類データの ArrayBuffer
 * @throws {EdinetApiError} API 通信エラー時
 *
 * @example
 * ```ts
 * const zipBuffer = await getDocument("S100ABC1", 1);
 * ```
 */
export async function getDocument(
  docId: string,
  type: 1 | 2 | 3 | 4 | 5 = 1
): Promise<ArrayBuffer> {
  if (!docId) {
    throw new EdinetApiError("書類管理番号 (docId) は必須です", 400);
  }

  const url = new URL(`${EDINET_API_BASE}/documents/${docId}`);
  url.searchParams.set("type", String(type));
  if (API_KEY) {
    url.searchParams.set("Subscription-Key", API_KEY);
  }

  const res = await fetchWithRetry(url.toString());
  return res.arrayBuffer();
}

/**
 * 企業名・証券コードで書類を横断検索する
 *
 * 直近 30 日間の書類一覧から企業名に部分一致する書類を抽出する。
 *
 * @param query - 検索キーワード (企業名 or 証券コード)
 * @param days  - 過去何日分を検索するか (デフォルト 30)
 * @returns マッチした企業のリスト (重複排除済み)
 * @throws {EdinetApiError} API 通信エラー時
 *
 * @example
 * ```ts
 * const results = await searchCompany("トヨタ");
 * results.forEach((r) => console.log(r.filerName, r.edinetCode));
 * ```
 */
export async function searchCompany(
  query: string,
  days = 30
): Promise<CompanySearchResult[]> {
  if (!query || query.trim().length === 0) {
    throw new EdinetApiError("検索キーワードを指定してください", 400);
  }

  const companyMap = new Map<
    string,
    { filerName: string; secCode: string | null; docCount: number; latestDate: string }
  >();
  const today = new Date();

  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    try {
      const list = await getDocumentList(dateStr);

      for (const doc of list.results) {
        const matches =
          doc.filerName.includes(query) ||
          doc.secCode === query ||
          doc.edinetCode === query;

        if (matches) {
          const existing = companyMap.get(doc.edinetCode);
          if (existing) {
            existing.docCount++;
            if (dateStr > existing.latestDate) {
              existing.latestDate = dateStr;
            }
          } else {
            companyMap.set(doc.edinetCode, {
              filerName: doc.filerName,
              secCode: doc.secCode,
              docCount: 1,
              latestDate: dateStr,
            });
          }
        }
      }
    } catch (error) {
      // 土日祝など書類が存在しない日はスキップ
      console.warn(`[EDINET] ${dateStr} の書類一覧取得をスキップ: ${(error as Error).message}`);
    }
  }

  return Array.from(companyMap.entries()).map(([edinetCode, info]) => ({
    edinetCode,
    filerName: info.filerName,
    secCode: info.secCode,
    docCount: info.docCount,
    latestSubmitDate: info.latestDate,
  }));
}

/**
 * 指定企業の財務データを取得する (複数年度対応)
 *
 * 有価証券報告書の XBRL データをパースして主要財務指標を抽出する。
 *
 * @param edinetCode - EDINET コード
 * @param years      - 取得年数 (デフォルト 3)
 * @returns 年度ごとの財務データ配列 (新しい順)
 * @throws {EdinetApiError} API 通信エラーまたはデータ不在時
 *
 * @example
 * ```ts
 * const financials = await getFinancialData("E00001", 5);
 * financials.forEach((f) => {
 *   console.log(`${f.fiscalYear}: 売上 ${f.revenue}, 純利益 ${f.netIncome}`);
 * });
 * ```
 */
export async function getFinancialData(
  edinetCode: string,
  years = 3
): Promise<FinancialData[]> {
  if (!edinetCode) {
    throw new EdinetApiError("EDINET コードは必須です", 400);
  }

  const results: FinancialData[] = [];
  const today = new Date();

  // 有報提出は通常 6 月末までなので、各年度の 1/1 〜 12/31 を走査
  for (let y = 0; y < years; y++) {
    const targetYear = today.getFullYear() - y;
    let found = false;

    // 各月の末日付近を抽出 (全日走査は API 制限上非現実的)
    for (let month = 6; month >= 1 && !found; month--) {
      const endOfMonth = new Date(targetYear, month, 0);
      const dateStr = endOfMonth.toISOString().slice(0, 10);

      try {
        const list = await getDocumentList(dateStr, "2");
        // 有価証券報告書 (docTypeCode: "120") を検索
        const yuhoDoc = list.results.find(
          (doc) =>
            doc.edinetCode === edinetCode &&
            doc.docTypeCode === "120" &&
            doc.xbrlFlag === "1"
        );

        if (yuhoDoc) {
          const zipBuffer = await getDocument(yuhoDoc.docID, 1);
          // ZIP 内の XBRL ファイルを展開してパースする
          // (実運用では JSZip 等を使用して展開)
          const xbrlContent = await extractXbrlFromZip(zipBuffer);
          const financialData = parseXbrl(xbrlContent, edinetCode);
          financialData.companyName = yuhoDoc.filerName;
          financialData.fiscalYear = String(targetYear);
          financialData.periodEnd = yuhoDoc.periodEnd ?? "";
          results.push(financialData);
          found = true;
        }
      } catch {
        // 該当日にデータなし — 次の月を試行
      }
    }
  }

  if (results.length === 0) {
    throw new EdinetApiError(
      `EDINET コード ${edinetCode} の有価証券報告書が見つかりませんでした`,
      404
    );
  }

  // 新しい年度順にソート
  results.sort((a, b) => b.fiscalYear.localeCompare(a.fiscalYear));
  return results;
}

// ---------------------------------------------------------------------------
// ZIP 展開ヘルパー (簡易実装)
// ---------------------------------------------------------------------------

/**
 * ZIP バッファから XBRL ファイルのテキストを抽出する
 *
 * @param zipBuffer - ZIP ファイルの ArrayBuffer
 * @returns XBRL (XML) テキスト
 */
async function extractXbrlFromZip(zipBuffer: ArrayBuffer): Promise<string> {
  // 実運用では JSZip や yauzl を使用して展開する。
  // ここではインターフェースのみ定義し、将来の実装に備える。
  try {
    const { default: JSZip } = await import("jszip");
    const zip = await JSZip.loadAsync(zipBuffer);

    // XBRL ファイルを検索 (.xbrl 拡張子)
    const xbrlFileName = Object.keys(zip.files).find(
      (name) =>
        name.endsWith(".xbrl") &&
        !name.includes("__MACOSX") &&
        name.includes("XBRL/PublicDoc")
    );

    if (!xbrlFileName) {
      throw new Error("ZIP 内に XBRL ファイルが見つかりませんでした");
    }

    return await zip.files[xbrlFileName].async("text");
  } catch (error) {
    throw new EdinetApiError(
      `XBRL ファイルの展開に失敗しました: ${(error as Error).message}`,
      500
    );
  }
}
