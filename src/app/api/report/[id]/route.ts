import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import prisma from "@/lib/prisma";

// ---------------------------------------------------------------------------
// GET /api/report/:id — レポート取得（生成状況含む）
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

    const report = await prisma.report.findUnique({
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

    if (!report) {
      return NextResponse.json(
        { error: "レポートが見つかりません" },
        { status: 404 },
      );
    }

    // 自分のレポートのみ閲覧可能
    if (report.userId !== user.id) {
      return NextResponse.json(
        { error: "このレポートにアクセスする権限がありません" },
        { status: 403 },
      );
    }

    return NextResponse.json({
      report: {
        id: report.id,
        title: report.title,
        content: report.status === "GENERATING" ? null : report.content,
        status: report.status,
        company: report.company,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
      },
    });
  } catch (error) {
    console.error("[GET /api/report/:id]", error);
    return NextResponse.json(
      { error: "レポートの取得中にエラーが発生しました" },
      { status: 500 },
    );
  }
}
