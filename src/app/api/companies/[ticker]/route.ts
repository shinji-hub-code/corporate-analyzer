import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// ---------------------------------------------------------------------------
// GET /api/companies/:ticker — 企業詳細情報取得（財務データ含む）
// ---------------------------------------------------------------------------
export async function GET(
  _req: NextRequest,
  { params }: { params: { ticker: string } },
) {
  try {
    const { ticker } = params;

    const company = await prisma.company.findUnique({
      where: { ticker },
      include: {
        financials: {
          orderBy: [{ fiscalYear: "desc" }, { quarter: "desc" }],
          take: 20, // 直近 5 年分（年次 + 四半期）を十分カバー
        },
      },
    });

    if (!company) {
      return NextResponse.json(
        { error: "企業が見つかりません" },
        { status: 404 },
      );
    }

    // BigInt を string に変換してシリアライズ
    const serialized = {
      ...company,
      marketCap: company.marketCap?.toString() ?? null,
      financials: company.financials.map((f) => ({
        ...f,
        revenue: f.revenue?.toString() ?? null,
        operatingIncome: f.operatingIncome?.toString() ?? null,
        netIncome: f.netIncome?.toString() ?? null,
        totalAssets: f.totalAssets?.toString() ?? null,
        totalEquity: f.totalEquity?.toString() ?? null,
      })),
    };

    return NextResponse.json({ company: serialized });
  } catch (error) {
    console.error("[GET /api/companies/:ticker]", error);
    return NextResponse.json(
      { error: "企業情報の取得中にエラーが発生しました" },
      { status: 500 },
    );
  }
}
