"use client";

import React from "react";

// ---------- Types ----------
interface SWOTData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

interface SWOTCardProps {
  data: SWOTData;
  companyName?: string;
  className?: string;
}

// ---------- Quadrant Config ----------
const quadrants = [
  {
    key: "strengths" as const,
    title: "強み (Strengths)",
    icon: "S",
    bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
    borderColor: "border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-500",
    textColor: "text-emerald-800 dark:text-emerald-300",
    bulletColor: "text-emerald-500 dark:text-emerald-400",
  },
  {
    key: "weaknesses" as const,
    title: "弱み (Weaknesses)",
    icon: "W",
    bgColor: "bg-red-50 dark:bg-red-900/20",
    borderColor: "border-red-200 dark:border-red-800",
    iconBg: "bg-red-500",
    textColor: "text-red-800 dark:text-red-300",
    bulletColor: "text-red-500 dark:text-red-400",
  },
  {
    key: "opportunities" as const,
    title: "機会 (Opportunities)",
    icon: "O",
    bgColor: "bg-blue-50 dark:bg-blue-900/20",
    borderColor: "border-blue-200 dark:border-blue-800",
    iconBg: "bg-blue-500",
    textColor: "text-blue-800 dark:text-blue-300",
    bulletColor: "text-blue-500 dark:text-blue-400",
  },
  {
    key: "threats" as const,
    title: "脅威 (Threats)",
    icon: "T",
    bgColor: "bg-amber-50 dark:bg-amber-900/20",
    borderColor: "border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-500",
    textColor: "text-amber-800 dark:text-amber-300",
    bulletColor: "text-amber-500 dark:text-amber-400",
  },
];

// ---------- Component ----------
export default function SWOTCard({
  data,
  companyName,
  className = "",
}: SWOTCardProps) {
  return (
    <div className={`${className}`}>
      {companyName && (
        <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-slate-100">
          {companyName} - SWOT分析
        </h3>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {quadrants.map((q) => {
          const items = data[q.key];

          return (
            <div
              key={q.key}
              className={`rounded-xl border p-5 ${q.bgColor} ${q.borderColor} transition-shadow hover:shadow-md`}
            >
              {/* Header */}
              <div className="mb-3 flex items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-white ${q.iconBg}`}
                >
                  {q.icon}
                </span>
                <h4 className={`text-sm font-bold ${q.textColor}`}>
                  {q.title}
                </h4>
              </div>

              {/* Items */}
              <ul className="space-y-2">
                {items.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <span className={`mt-0.5 ${q.bulletColor}`}>
                      &#9679;
                    </span>
                    <span className="text-gray-700 dark:text-slate-300">
                      {item}
                    </span>
                  </li>
                ))}
                {items.length === 0 && (
                  <li className="text-xs text-gray-400 dark:text-slate-500">
                    データなし
                  </li>
                )}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
