import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import Stripe from "stripe";
import prisma from "@/lib/prisma";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2024-10-28.acacia",
});

// ---------------------------------------------------------------------------
// POST /api/stripe/portal — カスタマーポータルセッション作成
// ---------------------------------------------------------------------------
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "ユーザーが見つかりません" },
        { status: 404 },
      );
    }

    if (!user.stripeCustomerId) {
      return NextResponse.json(
        { error: "Stripe の顧客情報が見つかりません。先にプランを購入してください。" },
        { status: 400 },
      );
    }

    // returnUrl をリクエストボディから取得
    let returnUrl = `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}/dashboard`;
    try {
      const body = await req.json();
      if (body.returnUrl && typeof body.returnUrl === "string") {
        returnUrl = body.returnUrl;
      }
    } catch {
      // body が空の場合はデフォルト returnUrl を使用
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: returnUrl,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error) {
    console.error("[POST /api/stripe/portal]", error);
    return NextResponse.json(
      { error: "カスタマーポータルの作成に失敗しました" },
      { status: 500 },
    );
  }
}
