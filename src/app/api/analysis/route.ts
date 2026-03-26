import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { checkAnalysisLimit } from "@/lib/rate-limit";

// ---------------------------------------------------------------------------
// POST /api/analysis — 分析実行
// ---------------------------------------------------------------------------
const analysisSchema = z.object({
  companyId: z.string().min(1, "companyId は必須です"),
  type: z.enum(["FINANCIAL", "COMPETITIVE", "FULL"]),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = analysisSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "入力値が不正です", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { companyId, type } = parsed.data;

    // ユーザー取得
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 },
      );
    }

    // FULL 分析は BASIC 以上が必要
    if (type === "FULL" && user.plan === "FREE") {
      return NextResponse.json(
        {
          error: "FULL 分析には BASIC プラン以上が必要です",
          requiredPlan: "BASIC",
        },
        { status: 403 },
      );
    }

    // 月間分析回数制限チェック
    const limitResult = await checkAnalysisLimit(user.id, user.plan);
    if (!limitResult.allowed) {
      return NextResponse.json(
        {
          error: "月間分析回数の上限に達しました",
          limit: limitResult.limit,
          used: limitResult.used,
          plan: user.plan,
        },
        { status: 429 },
      );
    }

    // 対象企業の存在確認
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: {
        financials: {
          orderBy: { fiscalYear: "desc" },
          take: 5,
        },
      },
    });

    if (!company) {
      return NextResponse.json(
        { error: "企業が見つかりません" },
        { status: 404 },
      );
    }

    // 分析コンテンツを生成
    const analysisContent = generateAnalysis(company, type);

    // 分析結果をDBに保存
    const analysisType = type === "FULL" ? "FINANCIAL" : type;
    const analysis = await prisma.analysis.create({
      data: {
        userId: user.id,
        companyId,
        type: analysisType as "FINANCIAL" | "COMPETITIVE",
        content: analysisContent,
      },
    });

    return NextResponse.json({ analysis }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/analysis]", error);
    return NextResponse.json(
      { error: "分析の実行中にエラーが発生しました" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// 分析ロジック（簡易版 — 実運用では外部 AI サービスを呼び出す）
// ---------------------------------------------------------------------------
function generateAnalysis(
  company: {
    name: string;
    sector: string | null;
    financials: Array<{
      fiscalYear: number;
      revenue: bigint | null;
      operatingIncome: bigint | null;
      netIncome: bigint | null;
      roe: number | null;
      roa: number | null;
      operatingMargin: number | null;
      netMargin: number | null;
      per: number | null;
      pbr: number | null;
    }>;
  },
  type: string,
) {
  const latest = company.financials[0];

  const base = {
    companyName: company.name,
    sector: company.sector,
    analyzedAt: new Date().toISOString(),
    type,
  };

  if (type === "FINANCIAL" || type === "FULL") {
    return {
      ...base,
      financial: {
        latestFiscalYear: latest?.fiscalYear ?? null,
        revenue: latest?.revenue?.toString() ?? null,
        operatingIncome: latest?.operatingIncome?.toString() ?? null,
        netIncome: latest?.netIncome?.toString() ?? null,
        profitability: {
          roe: latest?.roe ?? null,
          roa: latest?.roa ?? null,
          operatingMargin: latest?.operatingMargin ?? null,
          netMargin: latest?.netMargin ?? null,
        },
        valuation: {
          per: latest?.per ?? null,
          pbr: latest?.pbr ?? null,
        },
        trend: company.financials.map((f) => ({
          year: f.fiscalYear,
          revenue: f.revenue?.toString() ?? null,
          netIncome: f.netIncome?.toString() ?? null,
        })),
      },
    };
  }

  // COMPETITIVE
  return {
    ...base,
    competitive: {
      sector: company.sector,
      note: "競合分析は今後実装される外部データソースとの連携が必要です",
    },
  };
}
