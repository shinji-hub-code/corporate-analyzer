import { NextRequest, NextResponse } from "next/server";

// ---------------------------------------------------------------------------
// GET /api/news — 企業関連ニュース取得
// ---------------------------------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const companyName = searchParams.get("companyName");
    const days = Math.min(Number(searchParams.get("days") ?? 7), 30);

    if (!companyName) {
      return NextResponse.json(
        { error: "companyName パラメータは必須です" },
        { status: 400 },
      );
    }

    const apiKey = process.env.NEWS_API_KEY;

    // NEWS_API_KEY が未設定の場合はモック応答を返す
    if (!apiKey) {
      return NextResponse.json({
        articles: [],
        totalResults: 0,
        message:
          "ニュース API キーが設定されていません。.env に NEWS_API_KEY を追加してください。",
      });
    }

    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - days);
    const fromStr = fromDate.toISOString().split("T")[0];

    const url = new URL("https://newsapi.org/v2/everything");
    url.searchParams.set("q", companyName);
    url.searchParams.set("from", fromStr);
    url.searchParams.set("sortBy", "publishedAt");
    url.searchParams.set("language", "ja");
    url.searchParams.set("pageSize", "20");
    url.searchParams.set("apiKey", apiKey);

    const response = await fetch(url.toString(), {
      next: { revalidate: 600 }, // 10 分キャッシュ
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("[News API Error]", errorData);
      return NextResponse.json(
        { error: "ニュースの取得に失敗しました" },
        { status: 502 },
      );
    }

    const data = await response.json();

    const articles = (data.articles ?? []).map(
      (article: {
        title: string;
        description: string | null;
        url: string;
        urlToImage: string | null;
        publishedAt: string;
        source: { name: string };
      }) => ({
        title: article.title,
        description: article.description,
        url: article.url,
        imageUrl: article.urlToImage,
        publishedAt: article.publishedAt,
        source: article.source?.name ?? "Unknown",
      }),
    );

    return NextResponse.json({
      articles,
      totalResults: data.totalResults ?? 0,
    });
  } catch (error) {
    console.error("[GET /api/news]", error);
    return NextResponse.json(
      { error: "ニュースの取得中にエラーが発生しました" },
      { status: 500 },
    );
  }
}
