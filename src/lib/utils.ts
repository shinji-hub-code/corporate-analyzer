import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// ---------------------------------------------------------------------------
// className 結合（clsx + tailwind-merge）
// ---------------------------------------------------------------------------
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---------------------------------------------------------------------------
// 通貨フォーマット（日本円）
// ---------------------------------------------------------------------------
const JPY_FORMATTER = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
  maximumFractionDigits: 0,
});

/**
 * 日本円フォーマット
 * @param value - 金額（number | bigint | string）
 * @returns フォーマット済み文字列（例: "￥1,234,567"）
 */
export function formatCurrency(value: number | bigint | string | null | undefined): string {
  if (value === null || value === undefined) return "-";

  const num = typeof value === "string" ? Number(value) : Number(value);
  if (isNaN(num)) return "-";

  // 1億以上は「億」単位で表示
  if (Math.abs(num) >= 1_0000_0000) {
    const oku = num / 1_0000_0000;
    return `${oku.toLocaleString("ja-JP", { maximumFractionDigits: 1 })}億円`;
  }

  // 1万以上は「万」単位で表示
  if (Math.abs(num) >= 1_0000) {
    const man = num / 1_0000;
    return `${man.toLocaleString("ja-JP", { maximumFractionDigits: 1 })}万円`;
  }

  return JPY_FORMATTER.format(num);
}

// ---------------------------------------------------------------------------
// 数値フォーマット
// ---------------------------------------------------------------------------
/**
 * 数値をカンマ区切りでフォーマット
 * @param value - 数値
 * @param decimals - 小数点以下の桁数（デフォルト: 0）
 * @returns フォーマット済み文字列（例: "1,234,567"）
 */
export function formatNumber(
  value: number | string | null | undefined,
  decimals: number = 0,
): string {
  if (value === null || value === undefined) return "-";

  const num = typeof value === "string" ? Number(value) : value;
  if (isNaN(num)) return "-";

  return num.toLocaleString("ja-JP", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ---------------------------------------------------------------------------
// パーセントフォーマット
// ---------------------------------------------------------------------------
/**
 * パーセント表記にフォーマット
 * @param value - 数値（0.15 = 15%）。すでに %値の場合は asRatio を false にする
 * @param decimals - 小数点以下の桁数（デフォルト: 1）
 * @param asRatio - true の場合、value を 100 倍する（デフォルト: false）
 * @returns フォーマット済み文字列（例: "15.0%"）
 */
export function formatPercent(
  value: number | null | undefined,
  decimals: number = 1,
  asRatio: boolean = false,
): string {
  if (value === null || value === undefined) return "-";
  if (isNaN(value)) return "-";

  const display = asRatio ? value * 100 : value;
  return `${display.toFixed(decimals)}%`;
}

// ---------------------------------------------------------------------------
// 日付フォーマット
// ---------------------------------------------------------------------------
/**
 * 日付をフォーマット
 * @param date - Date オブジェクト、ISO文字列、またはタイムスタンプ
 * @param format - "short" = "2024/01/15", "long" = "2024年1月15日", "relative" = "3日前"
 * @returns フォーマット済み文字列
 */
export function formatDate(
  date: Date | string | number | null | undefined,
  format: "short" | "long" | "relative" = "short",
): string {
  if (date === null || date === undefined) return "-";

  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "-";

  if (format === "relative") {
    return getRelativeTime(d);
  }

  if (format === "long") {
    return d.toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // short
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}/${m}/${day}`;
}

/**
 * 相対時間を返す
 */
function getRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSeconds < 60) return "たった今";
  if (diffMinutes < 60) return `${diffMinutes}分前`;
  if (diffHours < 24) return `${diffHours}時間前`;
  if (diffDays < 30) return `${diffDays}日前`;
  if (diffMonths < 12) return `${diffMonths}ヶ月前`;
  return `${diffYears}年前`;
}
