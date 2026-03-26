import prisma from "@/lib/prisma";
import type { Plan } from "@prisma/client";

// ---------------------------------------------------------------------------
// プラン別の月間分析回数制限
// ---------------------------------------------------------------------------
const PLAN_LIMITS: Record<Plan, number> = {
  FREE: 3,
  BASIC: 20,
  PRO: Infinity, // 無制限
};

export interface AnalysisLimitResult {
  allowed: boolean;
  limit: number;
  used: number;
  remaining: number;
}

/**
 * 月間分析回数の制限チェック
 *
 * @param userId - ユーザー ID
 * @param plan   - 現在のプラン
 * @returns 分析が許可されるかどうか、及び使用状況
 */
export async function checkAnalysisLimit(
  userId: string,
  plan: Plan,
): Promise<AnalysisLimitResult> {
  const limit = PLAN_LIMITS[plan];

  // PRO プランは無制限
  if (limit === Infinity) {
    return { allowed: true, limit: -1, used: 0, remaining: -1 };
  }

  // 今月の開始日を計算
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // 今月の分析回数を取得
  const used = await prisma.analysis.count({
    where: {
      userId,
      createdAt: {
        gte: startOfMonth,
      },
    },
  });

  const remaining = Math.max(0, limit - used);

  return {
    allowed: used < limit,
    limit,
    used,
    remaining,
  };
}

/**
 * 指定ユーザーの現在月の分析使用状況を取得（UI 表示用）
 */
export async function getAnalysisUsage(
  userId: string,
  plan: Plan,
): Promise<AnalysisLimitResult> {
  return checkAnalysisLimit(userId, plan);
}

/**
 * プラン別の制限値を取得
 */
export function getPlanLimit(plan: Plan): number {
  return PLAN_LIMITS[plan];
}
