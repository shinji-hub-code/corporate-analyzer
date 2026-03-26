"use client";

import React from "react";
import Card from "./Card";
import Button from "./Button";

/* ------------------------------------------------------------------ */
/*  CompanyCard                                                        */
/* ------------------------------------------------------------------ */

interface CompanyCardProps {
  name: string;
  ticker: string;
  industry: string;
  marketCap?: string;
  per?: number;
  roe?: number;
  onAnalyze?: () => void;
  className?: string;
}

export default function CompanyCard({
  name,
  ticker,
  industry,
  marketCap,
  per,
  roe,
  onAnalyze,
  className = "",
}: CompanyCardProps) {
  return (
    <Card hover className={className}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-base font-bold text-gray-900 dark:text-slate-50">
            {name}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-sm font-mono font-semibold text-indigo-600 dark:text-indigo-400">
              {ticker}
            </span>
            <span className="text-xs text-gray-400 dark:text-slate-500">|</span>
            <span className="text-xs text-gray-500 dark:text-slate-400">
              {industry}
            </span>
          </div>
        </div>

        {/* Logo placeholder */}
        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-100 to-cyan-100 dark:from-indigo-500/20 dark:to-cyan-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
          {name.charAt(0)}
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {marketCap && (
          <div>
            <p className="text-xs text-gray-400 dark:text-slate-500">時価総額</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 mt-0.5">
              {marketCap}
            </p>
          </div>
        )}
        {per !== undefined && (
          <div>
            <p className="text-xs text-gray-400 dark:text-slate-500">PER</p>
            <p className="text-sm font-semibold text-gray-900 dark:text-slate-100 mt-0.5">
              {per.toFixed(1)}倍
            </p>
          </div>
        )}
        {roe !== undefined && (
          <div>
            <p className="text-xs text-gray-400 dark:text-slate-500">ROE</p>
            <p
              className={`text-sm font-semibold mt-0.5 ${
                roe >= 10
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-gray-900 dark:text-slate-100"
              }`}
            >
              {roe.toFixed(1)}%
            </p>
          </div>
        )}
      </div>

      {/* Action */}
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={onAnalyze}
        leftIcon={
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        }
      >
        分析する
      </Button>
    </Card>
  );
}
