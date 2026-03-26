import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";

// ---------------------------------------------------------------------------
// GET /api/analysis/:id — 分析結果取得
// ---------------------------------------------------------------------------
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const { id } = params;

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 },
      );
    }

    const analysis = await prisma.analysis.findUnique({
      where: { id },
      include: {
        company: {
          select: {
            id: true,
            name: true,
            ticker: true,
            sector: true,
          },
        },
      },
    });

    if (!analysis) {
      return NextResponse.json(
        { error: "分析結果が見つかりません" },
        { status: 404 },
      );
    }

    // 自分の分析結果のみ閲覧可能
    if (analysis.userId !== user.id) {
      return NextResponse.json(
        { error: "この分析結果にアクセスする権限がありません" },
        { status: 403 },
      );
    }

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("[GET /api/analysis/:id]", error);
    return NextResponse.json(
      { error: "分析結果の取得中にエラーが発生しました" },
      { status: 500 },
    );
  }
}
