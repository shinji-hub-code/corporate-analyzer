import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import OpenAI from "openai";
import prisma from "@/lib/prisma";

// ---------------------------------------------------------------------------
// POST /api/report — AI レポート生成開始（PRO プラン限定）
// ---------------------------------------------------------------------------
const reportSchema = z.object({
  companyId: z.string().min(1, "companyId は必須です"),
  title: z.string().min(1).max(200).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = reportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "入力値が不正です", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { companyId, title } = parsed.data;

    // ユーザー取得 & プラン確認
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 },
      );
    }

    if (user.plan !== "PRO") {
      return NextResponse.json(
        {
          error: "AI レポート生成は PRO プラン限定の機能です",
          requiredPlan: "PRO",
        },
        { status: 403 },
      );
    }

    // 対象企業の確認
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

    const reportTitle = title ?? `${company.name} AI分析レポート`;

    // レポートレコードを GENERATING ステータスで作成
    const report = await prisma.report.create({
      data: {
        userId: user.id,
        companyId,
        title: reportTitle,
        content: "",
        status: "GENERATING",
      },
    });

    // バックグラウンドでレポート生成を開始
    // (注意: Vercel のサーバーレス環境では waitUntil を使用するか、
    //  別途キューを利用することを推奨)
    generateReportAsync(report.id, company).catch((err) => {
      console.error("[Report Generation Failed]", err);
    });

    return NextResponse.json(
      {
        report: {
          id: report.id,
          title: report.title,
          status: report.status,
          createdAt: report.createdAt,
        },
        message: "レポート生成を開始しました",
      },
      { status: 202 },
    );
  } catch (error) {
    console.error("[POST /api/report]", error);
    return NextResponse.json(
      { error: "レポート生成の開始中にエラーが発生しました" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// バックグラウンド AI レポート生成
// ---------------------------------------------------------------------------
async function generateReportAsync(
  reportId: string,
  company: {
    name: string;
    sector: string | null;
    industry: string | null;
    description: string | null;
    financials: Array<{
      fiscalYear: number;
      revenue: bigint | null;
      operatingIncome: bigint | null;
      netIncome: bigint | null;
      roe: number | null;
      roa: number | null;
      operatingMargin: number | null;
    }>;
  },
) {
  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const financialSummary = company.financials
      .map(
        (f) =>
          `${f.fiscalYear}年: 売上${f.revenue?.toString() ?? "N/A"}円, 営業利益${f.operatingIncome?.toString() ?? "N/A"}円, 純利益${f.netIncome?.toString() ?? "N/A"}円, ROE=${f.roe ?? "N/A"}%, 営業利益率=${f.operatingMargin ?? "N/A"}%`,
      )
      .join("\n");

    const prompt = `あなたは日本の企業分析の専門家です。以下の企業情報に基づき、投資家向けの詳細な分析レポートを日本語で作成してください。

## 企業情報
- 企業名: ${company.name}
- セクター: ${company.sector ?? "不明"}
- 業種: ${company.industry ?? "不明"}
- 概要: ${company.description ?? "情報なし"}

## 財務データ
${financialSummary || "財務データなし"}

## レポート構成
1. エグゼクティブサマリー
2. 財務分析（収益性・成長性・安定性）
3. 業界ポジショニング
4. SWOT分析
5. 投資判断に関する考察
6. リスク要因
7. 今後の見通し

マークダウン形式で出力してください。`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 4000,
      temperature: 0.7,
    });

    const content = completion.choices[0]?.message?.content ?? "";

    await prisma.report.update({
      where: { id: reportId },
      data: {
        content,
        status: "COMPLETED",
      },
    });
  } catch (error) {
    console.error("[generateReportAsync]", error);
    await prisma.report.update({
      where: { id: reportId },
      data: {
        content: "レポート生成中にエラーが発生しました。しばらく経ってから再度お試しください。",
        status: "FAILED",
      },
    });
  }
}
