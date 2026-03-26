import { Plan } from "@prisma/client";

// ===========================================
// Company
// ===========================================

export interface Company {
  id: string;
  edinetCode: string | null;
  ticker: string | null;
  name: string;
  nameEn: string | null;
  sector: string | null;
  industry: string | null;
  description: string | null;
  marketCap: number | null;
  employeeCount: number | null;
  foundedYear: number | null;
  website: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyWithFinancials extends Company {
  financials: Financial[];
}

export interface CompanySearchResult {
  id: string;
  name: string;
  ticker: string | null;
  sector: string | null;
  industry: string | null;
  marketCap: number | null;
}

// ===========================================
// Financial
// ===========================================

export interface Financial {
  id: string;
  companyId: string;
  fiscalYear: number;
  quarter: number | null;
  revenue: number | null;
  operatingIncome: number | null;
  netIncome: number | null;
  totalAssets: number | null;
  totalEquity: number | null;
  eps: number | null;
  bps: number | null;
  roe: number | null;
  roa: number | null;
  per: number | null;
  pbr: number | null;
  dividendYield: number | null;
  operatingMargin: number | null;
  netMargin: number | null;
  debtToEquity: number | null;
  createdAt: Date;
  updatedAt: Date;
}

// ===========================================
// Analysis
// ===========================================

export type AnalysisType = "FINANCIAL" | "COMPETITIVE" | "AI_REPORT";

export interface Analysis {
  id: string;
  userId: string;
  companyId: string;
  type: AnalysisType;
  content: AnalysisContent;
  createdAt: Date;
}

export interface FinancialAnalysisContent {
  type: "FINANCIAL";
  summary: string;
  profitability: {
    roe: number | null;
    roa: number | null;
    operatingMargin: number | null;
    netMargin: number | null;
    trend: "improving" | "stable" | "declining";
  };
  growth: {
    revenueGrowth: number | null;
    incomeGrowth: number | null;
    trend: "improving" | "stable" | "declining";
  };
  stability: {
    debtToEquity: number | null;
    currentRatio: number | null;
    rating: "strong" | "moderate" | "weak";
  };
  valuation: {
    per: number | null;
    pbr: number | null;
    dividendYield: number | null;
    assessment: "undervalued" | "fair" | "overvalued";
  };
  score: number; // 0-100
}

export interface CompetitiveAnalysisContent {
  type: "COMPETITIVE";
  summary: string;
  competitors: Array<{
    companyId: string;
    companyName: string;
    marketShare: number | null;
    strengths: string[];
    weaknesses: string[];
  }>;
  industryPosition: "leader" | "challenger" | "follower" | "niche";
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
}

export interface AiReportContent {
  type: "AI_REPORT";
  summary: string;
  sections: Array<{
    title: string;
    content: string;
  }>;
  recommendation: "strong_buy" | "buy" | "hold" | "sell" | "strong_sell";
  confidenceScore: number;
}

export type AnalysisContent =
  | FinancialAnalysisContent
  | CompetitiveAnalysisContent
  | AiReportContent;

// ===========================================
// Report
// ===========================================

export type ReportStatus = "GENERATING" | "COMPLETED" | "FAILED";

export interface Report {
  id: string;
  userId: string;
  companyId: string;
  title: string;
  content: string;
  status: ReportStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportWithCompany extends Report {
  company: Pick<Company, "id" | "name" | "ticker">;
}

// ===========================================
// API Response
// ===========================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

export interface PaginationParams {
  page?: number;
  perPage?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// ===========================================
// Plan & Feature Limits
// ===========================================

export interface PlanFeatures {
  analysesPerMonth: number;
  reportsPerMonth: number;
  companySearchResults: number;
  historicalDataYears: number;
  aiReportEnabled: boolean;
  exportEnabled: boolean;
  apiAccess: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanFeatures> = {
  FREE: {
    analysesPerMonth: 5,
    reportsPerMonth: 0,
    companySearchResults: 10,
    historicalDataYears: 1,
    aiReportEnabled: false,
    exportEnabled: false,
    apiAccess: false,
  },
  BASIC: {
    analysesPerMonth: 30,
    reportsPerMonth: 5,
    companySearchResults: 50,
    historicalDataYears: 5,
    aiReportEnabled: true,
    exportEnabled: true,
    apiAccess: false,
  },
  PRO: {
    analysesPerMonth: Infinity,
    reportsPerMonth: Infinity,
    companySearchResults: 100,
    historicalDataYears: 99,
    aiReportEnabled: true,
    exportEnabled: true,
    apiAccess: true,
  },
};

// ===========================================
// User (Session extension)
// ===========================================

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  plan: Plan;
}

// ===========================================
// Dashboard
// ===========================================

export interface DashboardStats {
  analysesThisMonth: number;
  analysesLimit: number;
  reportsThisMonth: number;
  reportsLimit: number;
  savedCompanies: number;
  recentAnalyses: Array<Analysis & { company: Pick<Company, "name" | "ticker"> }>;
}

// ===========================================
// Chart
// ===========================================

export interface ChartDataPoint {
  label: string;
  value: number;
  [key: string]: string | number;
}

export interface TimeSeriesDataPoint {
  date: string;
  [key: string]: string | number;
}
