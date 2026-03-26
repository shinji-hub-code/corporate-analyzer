import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import prisma from "@/lib/prisma";

// ---------------------------------------------------------------------------
// GET /api/companies — 企業検索
// ---------------------------------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") ?? "";
    const sector = searchParams.get("sector");
    const limit = Math.min(Number(searchParams.get("limit") ?? 20), 100);

    const where: Record<string, unknown> = {};

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { nameEn: { contains: q, mode: "insensitive" } },
        { ticker: { contains: q, mode: "insensitive" } },
      ];
    }

    if (sector) {
      where.sector = sector;
    }

    const companies = await prisma.company.findMany({
      where,
      take: limit,
      orderBy: { name: "asc" },
      select: {
        id: true,
        ticker: true,
        name: true,
        nameEn: true,
        sector: true,
        industry: true,
        marketCap: true,
      },
    });

    // BigInt は JSON にそのまま変換できないため string へ
    const serialized = companies.map((c) => ({
      ...c,
      marketCap: c.marketCap?.toString() ?? null,
    }));

    return NextResponse.json({ companies: serialized });
  } catch (error) {
    console.error("[GET /api/companies]", error);
    return NextResponse.json(
      { error: "企業検索中にエラーが発生しました" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// POST /api/companies — 企業データの取得・保存（EDINET 連携）
// ---------------------------------------------------------------------------
const createCompanySchema = z.object({
  edinetCode: z.string().optional(),
  ticker: z.string().optional(),
  name: z.string().min(1, "企業名は必須です"),
  nameEn: z.string().optional(),
  sector: z.string().optional(),
  industry: z.string().optional(),
  description: z.string().optional(),
  marketCap: z.number().optional(),
  employeeCount: z.number().int().optional(),
  foundedYear: z.number().int().optional(),
  website: z.string().url().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = createCompanySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "入力値が不正です", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = parsed.data;

    // edinetCode または ticker が既に存在するか確認
    if (data.edinetCode || data.ticker) {
      const existing = await prisma.company.findFirst({
        where: {
          OR: [
            ...(data.edinetCode ? [{ edinetCode: data.edinetCode }] : []),
            ...(data.ticker ? [{ ticker: data.ticker }] : []),
          ],
        },
      });

      if (existing) {
        // 既存の企業を更新
        const updated = await prisma.company.update({
          where: { id: existing.id },
          data: {
            ...data,
            marketCap: data.marketCap ? BigInt(data.marketCap) : undefined,
          },
        });

        return NextResponse.json({
          company: { ...updated, marketCap: updated.marketCap?.toString() ?? null },
          action: "updated",
        });
      }
    }

    // 新規作成
    const company = await prisma.company.create({
      data: {
        ...data,
        marketCap: data.marketCap ? BigInt(data.marketCap) : undefined,
      },
    });

    return NextResponse.json(
      {
        company: { ...company, marketCap: company.marketCap?.toString() ?? null },
        action: "created",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("[POST /api/companies]", error);
    return NextResponse.json(
      { error: "企業データの保存中にエラーが発生しました" },
      { status: 500 },
    );
  }
}
