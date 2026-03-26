"use client";

import React from "react";

// ---------- Types ----------
type Sentiment = "positive" | "neutral" | "negative";

interface NewsItem {
  id: string;
  title: string;
  source: string;
  publishedAt: string;
  url: string;
  summary?: string;
  sentiment: Sentiment;
  sentimentScore?: number; // -1.0 ~ 1.0
}

interface NewsCardProps {
  news: NewsItem;
  className?: string;
}

interface NewsListProps {
  items: NewsItem[];
  title?: string;
  className?: string;
}

// ---------- Helpers ----------
const sentimentConfig: Record<
  Sentiment,
  { label: string; bg: string; text: string; dot: string }
> = {
  positive: {
    label: "ポジティブ",
    bg: "bg-emerald-100 dark:bg-emerald-900/30",
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  neutral: {
    label: "ニュートラル",
    bg: "bg-gray-100 dark:bg-slate-700",
    text: "text-gray-600 dark:text-slate-400",
    dot: "bg-gray-400",
  },
  negative: {
    label: "ネガティブ",
    bg: "bg-red-100 dark:bg-red-900/30",
    text: "text-red-700 dark:text-red-400",
    dot: "bg-red-500",
  },
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const timeAgo = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "1時間以内";
  if (diffHours < 24) return `${diffHours}時間前`;
  if (diffDays < 7) return `${diffDays}日前`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}週間前`;
  return formatDate(dateStr);
};

// ---------- Sentiment Badge ----------
function SentimentBadge({ sentiment }: { sentiment: Sentiment }) {
  const config = sentimentConfig[sentiment];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.bg} ${config.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

// ---------- Single News Card ----------
export function NewsCard({ news, className = "" }: NewsCardProps) {
  return (
    <a
      href={news.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`group block rounded-xl border border-gray-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600 ${className}`}
    >
      {/* Top: Source + Date + Sentiment */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
          <span className="font-medium text-gray-700 dark:text-slate-300">
            {news.source}
          </span>
          <span>|</span>
          <span>{timeAgo(news.publishedAt)}</span>
        </div>
        <SentimentBadge sentiment={news.sentiment} />
      </div>

      {/* Title */}
      <h4 className="mb-1 text-sm font-bold text-gray-900 transition-colors group-hover:text-primary-600 dark:text-slate-100 dark:group-hover:text-primary-400">
        {news.title}
      </h4>

      {/* Summary */}
      {news.summary && (
        <p className="line-clamp-2 text-xs leading-relaxed text-gray-600 dark:text-slate-400">
          {news.summary}
        </p>
      )}

      {/* Sentiment score bar */}
      {news.sentimentScore !== undefined && (
        <div className="mt-3 flex items-center gap-2">
          <span className="text-[10px] text-gray-400 dark:text-slate-500">
            スコア
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full transition-all ${
                news.sentimentScore >= 0.3
                  ? "bg-emerald-500"
                  : news.sentimentScore <= -0.3
                    ? "bg-red-500"
                    : "bg-gray-400"
              }`}
              style={{
                width: `${((news.sentimentScore + 1) / 2) * 100}%`,
              }}
            />
          </div>
          <span className="text-[10px] font-medium text-gray-500 dark:text-slate-400">
            {news.sentimentScore > 0 ? "+" : ""}
            {news.sentimentScore.toFixed(2)}
          </span>
        </div>
      )}
    </a>
  );
}

// ---------- News List ----------
export default function NewsList({
  items,
  title = "最新ニュース",
  className = "",
}: NewsListProps) {
  // Sentiment summary
  const sentimentCounts = items.reduce(
    (acc, item) => {
      acc[item.sentiment]++;
      return acc;
    },
    { positive: 0, neutral: 0, negative: 0 } as Record<Sentiment, number>
  );

  return (
    <div className={className}>
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">
          {title}
        </h3>
        {/* Sentiment summary */}
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {sentimentCounts.positive}件
          </span>
          <span className="flex items-center gap-1 text-gray-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-gray-400" />
            {sentimentCounts.neutral}件
          </span>
          <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            {sentimentCounts.negative}件
          </span>
        </div>
      </div>

      {/* News grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {items.map((news) => (
          <NewsCard key={news.id} news={news} />
        ))}
      </div>

      {items.length === 0 && (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-gray-300 py-12 text-sm text-gray-400 dark:border-slate-600 dark:text-slate-500">
          ニュースはありません
        </div>
      )}
    </div>
  );
}
