import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://picklenote.vercel.app";
const siteName = "픽클노트";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} | IT·AI 툴·소프트웨어 문제 해결 가이드`,
    template: `%s | ${siteName}`,
  },
  description:
    "AI 툴 활용법, 윈도우·PC 오류 해결, 소프트웨어 실무 생산성 가이드를 알기 쉽게 정리하는 픽클노트입니다.",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteUrl,
    siteName,
  },
  twitter: {
    card: "summary_large_image",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.NAVER_SITE_VERIFICATION
      ? { "naver-site-verification": process.env.NAVER_SITE_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-white text-neutral-900 antialiased">
        <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4">
            <Link href="/" className="text-xl font-extrabold tracking-tight text-neutral-900">
              {siteName}
            </Link>
            <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-neutral-600">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="hover:text-neutral-900"
                >
                  {cat.name}
                </Link>
              ))}
              <Link
                href="/admin"
                className="rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-700 hover:bg-neutral-200"
              >
                글쓰기
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        <footer className="mt-16 border-t border-neutral-200 py-8 text-center text-xs text-neutral-500">
          © {new Date().getFullYear()} {siteName}. IT·AI 툴·소프트웨어 가이드 블로그
        </footer>
      </body>
    </html>
  );
}
