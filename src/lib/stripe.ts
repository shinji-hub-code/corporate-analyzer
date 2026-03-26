import Stripe from "stripe";
import { Plan } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// -----------------------------------------------
// Stripe クライアント初期化
// -----------------------------------------------

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
  typescript: true,
});

// -----------------------------------------------
// プラン定義
// -----------------------------------------------

export interface PlanConfig {
  name: string;
  plan: Plan;
  price: number;           // 月額（円）
  stripePriceId: string | null;
  features: string[];
  limits: {
    analysesPerMonth: number;
    reportsPerMonth: number;
    companySearchResults: number;
    historicalDataYears: number;
    aiReportEnabled: boolean;
    exportEnabled: boolean;
    apiAccess: boolean;
  };
}

export const PLAN_CONFIGS: Record<Plan, PlanConfig> = {
  FREE: {
    name: "Free",
    plan: Plan.FREE,
    price: 0,
    stripePriceId: null,
    features: [
      "基本的な企業検索",
      "直近1年の財務データ閲覧",
      "月5回の分析実行",
    ],
    limits: {
      analysesPerMonth: 5,
      reportsPerMonth: 0,
      companySearchResults: 10,
      historicalDataYears: 1,
      aiReportEnabled: false,
      exportEnabled: false,
      apiAccess: false,
    },
  },
  BASIC: {
    name: "Basic",
    plan: Plan.BASIC,
    price: 980,
    stripePriceId: process.env.STRIPE_BASIC_PRICE_ID ?? null,
    features: [
      "無制限の企業検索",
      "過去5年の財務データ",
      "月30回の分析実行",
      "月5回のAIレポート生成",
      "CSV/PDFエクスポート",
    ],
    limits: {
      analysesPerMonth: 30,
      reportsPerMonth: 5,
      companySearchResults: 50,
      historicalDataYears: 5,
      aiReportEnabled: true,
      exportEnabled: true,
      apiAccess: false,
    },
  },
  PRO: {
    name: "Pro",
    plan: Plan.PRO,
    price: 2980,
    stripePriceId: process.env.STRIPE_PRO_PRICE_ID ?? null,
    features: [
      "無制限の企業検索",
      "全期間の財務データ",
      "無制限の分析実行",
      "無制限のAIレポート生成",
      "CSV/PDFエクスポート",
      "API アクセス",
      "優先サポート",
    ],
    limits: {
      analysesPerMonth: Infinity,
      reportsPerMonth: Infinity,
      companySearchResults: 100,
      historicalDataYears: 99,
      aiReportEnabled: true,
      exportEnabled: true,
      apiAccess: true,
    },
  },
};

// -----------------------------------------------
// Checkout セッション作成
// -----------------------------------------------

export async function createCheckoutSession({
  userId,
  userEmail,
  plan,
  successUrl,
  cancelUrl,
}: {
  userId: string;
  userEmail: string;
  plan: Plan;
  successUrl: string;
  cancelUrl: string;
}): Promise<string> {
  const planConfig = PLAN_CONFIGS[plan];

  if (!planConfig.stripePriceId) {
    throw new Error(`Plan ${plan} does not have a Stripe price ID configured`);
  }

  // 既存の Stripe Customer を取得または作成
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });

  let customerId = user?.stripeCustomerId;

  if (!customerId) {
    const customer = await stripe.customers.create({
      email: userEmail,
      metadata: { userId },
    });
    customerId = customer.id;

    await prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: customerId },
    });
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: planConfig.stripePriceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    subscription_data: {
      metadata: { userId, plan },
    },
    metadata: { userId, plan },
  });

  if (!session.url) {
    throw new Error("Failed to create checkout session URL");
  }

  return session.url;
}

// -----------------------------------------------
// カスタマーポータルセッション作成
// -----------------------------------------------

export async function createPortalSession({
  userId,
  returnUrl,
}: {
  userId: string;
  returnUrl: string;
}): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCustomerId: true },
  });

  if (!user?.stripeCustomerId) {
    throw new Error("No Stripe customer ID found for user");
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: returnUrl,
  });

  return session.url;
}

// -----------------------------------------------
// Webhook ハンドラ
// -----------------------------------------------

export async function handleWebhookEvent(event: Stripe.Event): Promise<void> {
  switch (event.type) {
    // サブスクリプション作成・更新
    case "customer.subscription.created":
    case "customer.subscription.updated": {
      const subscription = event.data.object as Stripe.Subscription;
      const userId = subscription.metadata["userId"];
      const plan = (subscription.metadata["plan"] as Plan) ?? Plan.BASIC;

      if (!userId) {
        console.error("[Stripe] No userId in subscription metadata");
        return;
      }

      await prisma.subscription.upsert({
        where: { stripeSubscriptionId: subscription.id },
        create: {
          userId,
          stripeSubscriptionId: subscription.id,
          plan,
          status: mapSubscriptionStatus(subscription.status),
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        },
        update: {
          plan,
          status: mapSubscriptionStatus(subscription.status),
          currentPeriodStart: new Date(subscription.current_period_start * 1000),
          currentPeriodEnd: new Date(subscription.current_period_end * 1000),
          cancelAtPeriodEnd: subscription.cancel_at_period_end,
        },
      });

      // ユーザーのプランも更新
      const isActive = ["active", "trialing"].includes(subscription.status);
      await prisma.user.update({
        where: { id: userId },
        data: { plan: isActive ? plan : Plan.FREE },
      });

      console.log(
        `[Stripe] Subscription ${event.type}: user=${userId}, plan=${plan}, status=${subscription.status}`
      );
      break;
    }

    // サブスクリプション削除
    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const userId = subscription.metadata["userId"];

      if (!userId) return;

      await prisma.subscription.update({
        where: { stripeSubscriptionId: subscription.id },
        data: { status: "CANCELED" },
      });

      await prisma.user.update({
        where: { id: userId },
        data: { plan: Plan.FREE },
      });

      console.log(`[Stripe] Subscription deleted: user=${userId}`);
      break;
    }

    // 支払い成功
    case "invoice.payment_succeeded": {
      const invoice = event.data.object as Stripe.Invoice;
      console.log(
        `[Stripe] Payment succeeded: customer=${invoice.customer}, amount=${invoice.amount_paid}`
      );
      break;
    }

    // 支払い失敗
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      console.error(
        `[Stripe] Payment failed: customer=${invoice.customer}`
      );

      // ユーザーへの通知処理をここに追加
      break;
    }

    default:
      console.log(`[Stripe] Unhandled event type: ${event.type}`);
  }
}

// -----------------------------------------------
// ヘルパー
// -----------------------------------------------

function mapSubscriptionStatus(
  status: Stripe.Subscription.Status
): "ACTIVE" | "CANCELED" | "PAST_DUE" | "UNPAID" | "TRIALING" {
  const statusMap: Record<string, "ACTIVE" | "CANCELED" | "PAST_DUE" | "UNPAID" | "TRIALING"> = {
    active: "ACTIVE",
    canceled: "CANCELED",
    past_due: "PAST_DUE",
    unpaid: "UNPAID",
    trialing: "TRIALING",
    incomplete: "UNPAID",
    incomplete_expired: "CANCELED",
    paused: "CANCELED",
  };
  return statusMap[status] ?? "UNPAID";
}

export function getPlanConfig(plan: Plan): PlanConfig {
  return PLAN_CONFIGS[plan];
}

export function canAccessFeature(
  userPlan: Plan,
  feature: keyof PlanConfig["limits"]
): boolean {
  const config = PLAN_CONFIGS[userPlan];
  const value = config.limits[feature];
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value > 0;
  return false;
}
