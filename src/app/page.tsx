import React from "react";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { HeroGraphic } from "@/components/HeroGraphic";
import {
  PixelAiChipIcon,
  PixelFolderIcon,
  PixelMonitorGearIcon,
} from "@/components/PixelIcons";
import { PostCard, type PostCardItem } from "@/components/PostCard";
import { Sidebar } from "@/components/Sidebar";
import { getPopularPosts, getPublishedPosts } from "@/lib/posts";

export const revalidate = 60;

const FALLBACK_LATEST_POSTS: PostCardItem[] = [
  {
    id: "sample-1",
    slug: "chatgpt-최신-기능-정리",
    title: "ChatGPT 최신 기능 정리 (2026 ver.)",
    category: "ai-tools",
    thumbnail: null,
    created_at: "2026-12-02T00:00:00Z",
    href: "/category/ai-tools",
  },
  {
    id: "sample-2",
    slug: "윈도우-업데이트-오류-해결-방법",
    title: "윈도우 업데이트 오류 해결 방법",
    category: "pc-troubleshoot",
    thumbnail: null,
    created_at: "2026-12-01T00:00:00Z",
    href: "/category/pc-troubleshoot",
  },
  {
    id: "sample-3",
    slug: "notion-일정-할-일-관리하기",
    title: "Notion으로 일정·할 일 한 번에 관리하기",
    category: "software-tips",
    thumbnail: null,
    created_at: "2026-11-30T00:00:00Z",
    href: "/category/software-tips",
  },
];

const CATEGORY_SHORTCUTS = [
  {
    slug: "ai-tools",
    title: "AI 툴 활용",
    description: "생성형 AI·업무 자동화·활용법",
    bgClass: "bg-[#EEF1FF] border-[#D8DFFA] hover:border-[#172BDB]",
    icon: <PixelAiChipIcon className="h-11 w-11 shrink-0" />,
  },
  {
    slug: "pc-troubleshoot",
    title: "PC·오류해결",
    description: "에러·설정·문제 해결 가이드",
    bgClass: "bg-[#FFF0F0] border-[#F6D5D4] hover:border-[#FF625B]",
    icon: <PixelMonitorGearIcon className="h-11 w-11 shrink-0" />,
  },
  {
    slug: "software-tips",
    title: "소프트웨어·생산성",
    description: "유용한 프로그램·업무 효율 팁",
    bgClass: "bg-[#EBF3FF] border-[#D2E2FA] hover:border-[#172BDB]",
    icon: <PixelFolderIcon className="h-11 w-11 shrink-0" />,
  },
];

export default async function HomePage() {
  const [publishedPosts, popularPosts] = await Promise.all([
    getPublishedPosts(),
    getPopularPosts(3),
  ]);

  const hasRealPosts = publishedPosts.length > 0;
  const latestPosts: PostCardItem[] = hasRealPosts
    ? publishedPosts.slice(0, 6)
    : FALLBACK_LATEST_POSTS;

  const firstRowPosts = latestPosts.slice(0, 3);
  const secondRowPosts = latestPosts.slice(3, 6);

  return (
    /* C. 메인 콘텐츠 영역: PC 2단 레이아웃 (좌측 75% / 우측 사이드바 25%) */
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(270px,1fr)]">
      {/* 왼쪽 메인 영역 (약 75%) */}
      <div className="min-w-0 space-y-6">
        {/* C-1. 메인 히어로 배너 */}
        <section
          aria-labelledby="hero-heading"
          className="border border-[#DCE1F0] bg-[#EEF1FF] px-6 py-8 sm:px-10 sm:py-10"
        >
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-md space-y-4">
              <span className="inline-block bg-[#FF625B] px-3.5 py-1 text-xs font-extrabold tracking-[0.14em] text-white">
                PICK + CLICK
              </span>

              <h1
                id="hero-heading"
                className="text-3xl font-black leading-[1.25] tracking-tight text-[#11152F] sm:text-[38px]"
              >
                한 번에 찾고,
                <br />
                바로 해결하는 IT 메모
              </h1>

              <p className="text-sm font-medium leading-6 text-[#2A3054] sm:text-base">
                AI 툴 · PC 문제 · 생산성 꿀팁까지
                <br />
                픽클노트에서 간단하게!
              </p>
            </div>

            <div className="flex w-full justify-center md:w-auto md:justify-end">
              <HeroGraphic />
            </div>
          </div>
        </section>

        {/* 애드센스 슬롯 1: 메인 배너 아래 광고 영역 */}
        <AdSlot slot="below-hero" />

        {/* D. 카테고리 바로가기 3개 카드 */}
        <section aria-label="카테고리 바로가기">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {CATEGORY_SHORTCUTS.map((item) => (
              <Link
                key={item.slug}
                href={`/category/${item.slug}`}
                className={`group flex items-center gap-4 border px-5 py-5 transition-colors ${item.bgClass}`}
              >
                {item.icon}
                <div className="min-w-0">
                  <p className="flex items-center gap-1 text-[16px] font-extrabold text-[#11152F] group-hover:text-[#172BDB]">
                    <span className="truncate">{item.title}</span>
                    <span aria-hidden="true" className="text-[#172BDB]">
                      &rsaquo;
                    </span>
                  </p>
                  <p className="mt-1 truncate text-xs font-medium text-[#4B5274]">
                    {item.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* E. 최신 글 영역 */}
        <section aria-labelledby="latest-posts-heading" className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-[#DCE1F0] pb-3">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-5 w-1.5 bg-[#172BDB]"
              />
              <h2
                id="latest-posts-heading"
                className="text-xl font-extrabold tracking-tight text-[#11152F]"
              >
                최신 글
              </h2>
            </div>

            <Link
              href="/search"
              className="text-sm font-semibold text-[#4B5274] hover:text-[#172BDB] transition-colors"
            >
              더보기 &rsaquo;
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {firstRowPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {/* 애드센스 슬롯 2: 최신 글 영역 중간/하단 인피드 광고 영역 */}
          <AdSlot slot="in-feed" />

          {secondRowPosts.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {secondRowPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* F. 오른쪽 사이드바 (약 25%) */}
      <div className="min-w-0">
        <Sidebar popularPosts={popularPosts} />
      </div>
    </div>
  );
}
