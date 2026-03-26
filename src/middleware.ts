import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// 認証不要のパス
const publicPaths = [
  "/",
  "/auth/signin",
  "/auth/signout",
  "/auth/error",
  "/pricing",
  "/about",
  "/api/auth",
  "/api/webhook",
];

// プラン別のアクセス制御
const planProtectedPaths: Record<string, string[]> = {
  // BASIC以上が必要なパス
  BASIC: [
    "/dashboard/reports/create",
    "/dashboard/export",
    "/api/reports/generate",
    "/api/export",
  ],
  // PRO限定のパス
  PRO: [
    "/dashboard/api-keys",
    "/api/v1",
  ],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 静的ファイル・画像・_next はスキップ
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot)$/)
  ) {
    return NextResponse.next();
  }

  // パブリックパスのチェック
  const isPublicPath = publicPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  // Webhook エンドポイントは認証不要
  if (pathname.startsWith("/api/webhook")) {
    return NextResponse.next();
  }

  // NextAuth API は通過させる
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // JWT トークン取得
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // 未認証でダッシュボードやAPIにアクセス
  if (!token && !isPublicPath) {
    const signInUrl = new URL("/auth/signin", request.url);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  // 認証済みでサインインページにアクセス
  if (token && pathname === "/auth/signin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // プランベースのアクセス制御
  if (token) {
    const userPlan = (token as { plan?: string }).plan ?? "FREE";

    // PRO限定パスのチェック
    const isProPath = planProtectedPaths["PRO"]?.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`)
    );
    if (isProPath && userPlan !== "PRO") {
      return createPlanUpgradeResponse(request, "PRO");
    }

    // BASIC以上が必要なパスのチェック
    const isBasicPath = planProtectedPaths["BASIC"]?.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`)
    );
    if (isBasicPath && userPlan === "FREE") {
      return createPlanUpgradeResponse(request, "BASIC");
    }
  }

  // レスポンスヘッダーの追加
  const response = NextResponse.next();
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  return response;
}

function createPlanUpgradeResponse(
  request: NextRequest,
  requiredPlan: string
): NextResponse {
  const isApiRoute = request.nextUrl.pathname.startsWith("/api/");

  if (isApiRoute) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "PLAN_REQUIRED",
          message: `This feature requires the ${requiredPlan} plan or higher.`,
        },
      },
      { status: 403 }
    );
  }

  const pricingUrl = new URL("/pricing", request.url);
  pricingUrl.searchParams.set("required", requiredPlan);
  pricingUrl.searchParams.set("from", request.nextUrl.pathname);
  return NextResponse.redirect(pricingUrl);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
