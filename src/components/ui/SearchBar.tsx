"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface CompanySuggestion {
  id: string;
  name: string;
  ticker: string;
  industry: string;
}

interface SearchBarProps {
  onSelect: (company: CompanySuggestion) => void;
  placeholder?: string;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Mock data (実際にはAPIから取得)                                      */
/* ------------------------------------------------------------------ */

const MOCK_COMPANIES: CompanySuggestion[] = [
  { id: "7203", name: "トヨタ自動車", ticker: "7203", industry: "自動車" },
  { id: "6758", name: "ソニーグループ", ticker: "6758", industry: "電気機器" },
  { id: "9984", name: "ソフトバンクグループ", ticker: "9984", industry: "情報・通信" },
  { id: "6861", name: "キーエンス", ticker: "6861", industry: "電気機器" },
  { id: "8306", name: "三菱UFJフィナンシャル・グループ", ticker: "8306", industry: "銀行業" },
  { id: "6902", name: "デンソー", ticker: "6902", industry: "輸送用機器" },
  { id: "9432", name: "日本電信電話", ticker: "9432", industry: "情報・通信" },
  { id: "4063", name: "信越化学工業", ticker: "4063", industry: "化学" },
  { id: "7974", name: "任天堂", ticker: "7974", industry: "その他製品" },
  { id: "6501", name: "日立製作所", ticker: "6501", industry: "電気機器" },
];

/* ------------------------------------------------------------------ */
/*  useDebounce                                                        */
/* ------------------------------------------------------------------ */

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/* ------------------------------------------------------------------ */
/*  SearchBar                                                          */
/* ------------------------------------------------------------------ */

export default function SearchBar({
  onSelect,
  placeholder = "企業名または証券コードで検索...",
  className = "",
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedQuery = useDebounce(query, 250);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* Filter suggestions */
  const suggestions =
    debouncedQuery.length >= 1
      ? MOCK_COMPANIES.filter(
          (c) =>
            c.name.includes(debouncedQuery) ||
            c.ticker.includes(debouncedQuery) ||
            c.industry.includes(debouncedQuery)
        )
      : [];

  /* Close on click outside */
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  /* Open dropdown when suggestions are available */
  useEffect(() => {
    setIsOpen(suggestions.length > 0);
    setActiveIndex(-1);
  }, [suggestions.length]);

  /* Keyboard navigation */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setActiveIndex((i) => (i < suggestions.length - 1 ? i + 1 : 0));
          break;
        case "ArrowUp":
          e.preventDefault();
          setActiveIndex((i) => (i > 0 ? i - 1 : suggestions.length - 1));
          break;
        case "Enter":
          e.preventDefault();
          if (activeIndex >= 0 && activeIndex < suggestions.length) {
            handleSelect(suggestions[activeIndex]);
          }
          break;
        case "Escape":
          setIsOpen(false);
          inputRef.current?.blur();
          break;
      }
    },
    [isOpen, activeIndex, suggestions]
  );

  const handleSelect = (company: CompanySuggestion) => {
    setQuery(company.name);
    setIsOpen(false);
    onSelect(company);
  };

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      {/* Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-slate-500">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="
            w-full pl-12 pr-4 py-3.5
            bg-white dark:bg-slate-800
            border border-gray-200 dark:border-slate-700
            rounded-xl
            text-sm text-gray-900 dark:text-slate-100
            placeholder:text-gray-400 dark:placeholder:text-slate-500
            focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500
            transition-all duration-200
          "
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls="search-listbox"
        />
        {query && (
          <button
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
            aria-label="クリア"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && suggestions.length > 0 && (
        <ul
          id="search-listbox"
          role="listbox"
          className="
            absolute z-40 mt-2 w-full
            bg-white dark:bg-slate-800
            border border-gray-200 dark:border-slate-700
            rounded-xl shadow-xl shadow-black/10
            max-h-72 overflow-auto
            fade-in
          "
        >
          {suggestions.map((company, index) => (
            <li
              key={company.id}
              role="option"
              aria-selected={index === activeIndex}
              onClick={() => handleSelect(company)}
              className={`
                flex items-center gap-3 px-4 py-3 cursor-pointer
                transition-colors duration-150
                ${
                  index === activeIndex
                    ? "bg-indigo-50 dark:bg-indigo-500/10"
                    : "hover:bg-gray-50 dark:hover:bg-slate-700/50"
                }
                ${index !== suggestions.length - 1 ? "border-b border-gray-100 dark:border-slate-700/50" : ""}
              `}
            >
              {/* Icon */}
              <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-indigo-100 to-cyan-100 dark:from-indigo-500/20 dark:to-cyan-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs flex-shrink-0">
                {company.name.charAt(0)}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-slate-100 truncate">
                  {company.name}
                </p>
                <p className="text-xs text-gray-400 dark:text-slate-500">
                  {company.industry}
                </p>
              </div>

              <span className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 flex-shrink-0">
                {company.ticker}
              </span>
            </li>
          ))}
        </ul>
      )}

      {/* No results */}
      {isOpen && debouncedQuery.length >= 1 && suggestions.length === 0 && (
        <div className="absolute z-40 mt-2 w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl p-6 text-center fade-in">
          <p className="text-sm text-gray-500 dark:text-slate-400">
            「{debouncedQuery}」に一致する企業が見つかりません
          </p>
        </div>
      )}
    </div>
  );
}
