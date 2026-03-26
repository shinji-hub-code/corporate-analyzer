import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import prisma from "@/lib/prisma";
import type { Plan, SubscriptionStatus } from "@prisma/client";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2024-10-28.acacia",
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET ?? "";

// ---------------------------------------------------------------------------
// Price ID → Plan マッピング
// ---------------------------------------------------------------------------
const PRICE_TO_PLAN: Record<string, Plan> = {
  [process.env.STRIPE_PRICE_BASIC ?? ""]: "BASIC",
  [process.env.STRIPE_PRICE_PRO ?? ""]: "PRO",
};

// ---------------------------------------------------------------------------
// POST /api/stripe/webhook — Stripe Webhook 処理
// ---------------------------------------------------------------------------
export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "stripe-signature ヘッダーがありません" },
        { status: 400 },
      );
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error("[Webhook signature verification failed]", err);
      return NextResponse.json(
        { error: "Webhook 署名検証に失敗しました" },
        { status: 400 },
      );
    }

    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(
          event.data.object as Stripe.Checkout.Session,
        );
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(
          event.data.object as Stripe.Subscription,
        );
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(
          event.data.object as Stripe.Subscription,
        );
        break;

      case "invoice.payment_failed":
        await handlePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`[Webhook] 未処理のイベント: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[POST /api/stripe/webhook]", error);
    return NextResponse.json(
      { error: "Webhook 処理中にエラーが発生しました" },
      { status: 500 },
    );
  }
}

// ---------------------------------------------------------------------------
// checkout.session.completed — サブスクリプション開始
// ---------------------------------------------------------------------------
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const subscriptionId = session.subscription as string | null;

  if (!userId || !subscriptionId) {
    console.error("[handleCheckoutCompleted] userId または subscriptionId が不足");
    return;
  }

  // Stripe Subscription 詳細を取得
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const priceId = subscription.items.data[0]?.price?.id ?? "";
  const plan: Plan = PRICE_TO_PLAN[priceId] ?? "BASIC";

  // ユーザーのプランを更新
  await prisma.user.update({
    where: { id: userId },
    data: { plan },
  });

  // サブスクリプションレコードを upsert
  await prisma.subscription.upsert({
    where: { userId },
    create: {
      userId,
      stripeSubscriptionId: subscriptionId,
      plan,
      status: "ACTIVE",
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    },
    update: {
      stripeSubscriptionId: subscriptionId,
      plan,
      status: "ACTIVE",
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
    },
  });

  console.log(`[Checkout Completed] userId=${userId}, plan=${plan}`);
}

// ---------------------------------------------------------------------------
// customer.subscription.updated — プラン変更
// ---------------------------------------------------------------------------
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const subRecord = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!subRecord) {
    console.log(
      `[Subscription Updated] 未知のサブスクリプション: ${subscription.id}`,
    );
    return;
  }

  const priceId = subscription.items.data[0]?.price?.id ?? "";
  const plan: Plan = PRICE_TO_PLAN[priceId] ?? subRecord.plan;

  const statusMap: Record<string, SubscriptionStatus> = {
    active: "ACTIVE",
    canceled: "CANCELED",
    past_due: "PAST_DUE",
    unpaid: "UNPAID",
    trialing: "TRIALING",
  };
  const status: SubscriptionStatus =
    statusMap[subscription.status] ?? "ACTIVE";

  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      plan,
      status,
      currentPeriodStart: new Date(subscription.current_period_start * 1000),
      currentPeriodEnd: new Date(subscription.current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
  });

  // ユーザーのプランも更新
  await prisma.user.update({
    where: { id: subRecord.userId },
    data: { plan },
  });

  console.log(
    `[Subscription Updated] userId=${subRecord.userId}, plan=${plan}, status=${status}`,
  );
}

// ---------------------------------------------------------------------------
// customer.subscription.deleted — キャンセル
// ---------------------------------------------------------------------------
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const subRecord = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscription.id },
  });

  if (!subRecord) {
    console.log(
      `[Subscription Deleted] 未知のサブスクリプション: ${subscription.id}`,
    );
    return;
  }

  // プランを FREE に戻す
  await prisma.user.update({
    where: { id: subRecord.userId },
    data: { plan: "FREE" },
  });

  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscription.id },
    data: { status: "CANCELED" },
  });

  console.log(`[Subscription Deleted] userId=${subRecord.userId} → FREE`);
}

// ---------------------------------------------------------------------------
// invoice.payment_failed — 支払い失敗
// ---------------------------------------------------------------------------
async function handlePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = invoice.subscription as string | null;
  if (!subscriptionId) return;

  const subRecord = await prisma.subscription.findUnique({
    where: { stripeSubscriptionId: subscriptionId },
  });

  if (!subRecord) {
    console.log(
      `[Payment Failed] 未知のサブスクリプション: ${subscriptionId}`,
    );
    return;
  }

  await prisma.subscription.update({
    where: { stripeSubscriptionId: subscriptionId },
    data: { status: "PAST_DUE" },
  });

  console.log(`[Payment Failed] userId=${subRecord.userId}, invoice=${invoice.id}`);

  // TODO: ユーザーへの通知メール送信
}
