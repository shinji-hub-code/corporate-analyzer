"use client";

import { Noto_Sans_JP } from "next/font/google";
import { SessionProvider } from "next-auth/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  display: "swap",
  variable: "--font-noto-sans-jp",
});

/* ------------------------------------------------------------------ */
/*  Metadata は Server Component でないと export できないため、          */
/*  head タグで直接指定する。                                            */
/* ------------------------------------------------------------------ */

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <html lang="ja" className={`${notoSansJP.variable}`} suppressHydrationWarning>
      <head>
        <title>CorpLens — AI企業分析プラットフォーム</title>
        <meta
          name="description"
          content="AIを活用した企業分析プラットフォーム。財務分析・競合比較・AIレポートを瞬時に生成。"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* ダークモード初期化 — FOUC 防止 */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function(){
                try {
                  var mode = localStorage.getItem('theme');
                  if (mode === 'dark' || (!mode && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                  }
                } catch(e){}
              })();
            `,
          }}
        />
      </head>
      <body className={`${notoSansJP.className} antialiased min-h-screen`}>
        <SessionProvider>
          <QueryClientProvider client={queryClient}>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  borderRadius: "12px",
                  padding: "12px 16px",
                  fontSize: "14px",
                },
              }}
            />
          </QueryClientProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
