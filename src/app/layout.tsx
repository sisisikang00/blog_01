import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { VisitTracker } from "@/components/VisitTracker";
import { CATEGORIES } from "@/lib/categories";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://picklenote.vercel.app";
const siteName = "픽클노트";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName} (PickleNote) | 한 번에 찾고, 바로 해결하는 IT 메모`,
    template: `%s | ${siteName}`,
  },
  description:
    "AI 툴 활용법, 윈도우·PC 오류 해결, 소프트웨어 실무 생산성 꿀팁을 픽클노트(PickleNote)에서 간단하게 확인하세요.",
  alternates: {
    canonical: "/",
    types: {
      "application/rss+xml": `${siteUrl}/rss.xml`,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: siteUrl,
    siteName,
    title: `${siteName} (PickleNote) | PICK + CLICK`,
    description:
      "AI 툴 · PC 문제 · 생산성 꿀팁까지 픽클노트에서 간단하게 해결하세요.",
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
      <body className="flex min-h-screen flex-col bg-white text-[#11152F] antialiased">
        <VisitTracker />
        <SiteHeader />

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="mt-14 border-t border-[#DCE1F0] bg-[#F3F5FF]">
          <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div>
              <p className="text-base font-black italic tracking-tight">
                <span className="text-[#172BDB]">Pickle</span>
                <span className="text-[#FF625B]">Note</span>
                <span className="ml-2 text-xs font-bold not-italic tracking-widest text-[#4B5274]">
                  PICK + CLICK
                </span>
              </p>
              <p className="mt-1 text-xs text-[#4B5274]">
                IT·AI 툴·PC 오류해결·생산성 실용 노트
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#4B5274]">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="hover:text-[#172BDB]"
                >
                  {cat.name}
                </Link>
              ))}
              <Link href="/search" className="hover:text-[#172BDB]">
                검색
              </Link>
              <a href="/rss.xml" className="hover:text-[#172BDB]">
                RSS
              </a>
              <a href="/sitemap.xml" className="hover:text-[#172BDB]">
                Sitemap
              </a>
            </div>
          </div>
          <div className="border-t border-[#DCE1F0]">
            <div className="mx-auto max-w-[1320px] px-4 py-6 text-sm text-[#4B5274] sm:px-6 lg:px-8">
              <nav aria-label="회사 및 정책 안내" className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Link href="/about" className="hover:text-[#172BDB]">소개</Link>
                <span aria-hidden="true">|</span>
                <Link href="/privacy" className="hover:text-[#172BDB]">개인정보처리방침</Link>
                <span aria-hidden="true">|</span>
                <Link href="/terms" className="hover:text-[#172BDB]">이용약관</Link>
                <span aria-hidden="true">|</span>
                <Link href="/contact" className="hover:text-[#172BDB]">문의하기</Link>
              </nav>
              <p className="mt-5 border-t border-[#DCE1F0] pt-5">
                © {new Date().getFullYear()} SISIDETAIL. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
