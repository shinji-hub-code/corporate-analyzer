"use client";

import React from "react";
import Card from "./Card";

/* ------------------------------------------------------------------ */
/*  StatsCard                                                          */
/* ------------------------------------------------------------------ */

interface StatsCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  change?: number;          // % 変化率 (正=上昇, 負=下降)
  subtitle?: string;
  className?: string;
}

export default function StatsCard({
  icon,
  title,
  value,
  change,
  subtitle,
  className = "",
}: StatsCardProps) {
  const isPositive = change !== undefined && change >= 0;
  const changeColor = isPositive
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-red-500 dark:text-red-400";
  const changeBg = isPositive
    ? "bg-emerald-50 dark:bg-emerald-500/10"
    : "bg-red-50 dark:bg-red-500/10";

  return (
    <Card hover className={className}>
      <div className="flex items-start justify-between">
        {/* Left */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
            {title}
          </p>
          <p className="text-2xl font-bold text-gray-900 dark:text-slate-50">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-gray-400 dark:text-slate-500">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right */}
        <div className="flex flex-col items-end gap-2">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            {icon}
          </div>

          {change !== undefined && (
            <span
              className={`
                inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full
                text-xs font-semibold ${changeColor} ${changeBg}
              `}
            >
              {isPositive ? (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
              ) : (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              )}
              {Math.abs(change).toFixed(1)}%
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
