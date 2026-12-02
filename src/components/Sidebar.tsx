import React from "react";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import {
  PixelBrowserClickIcon,
  PixelFlameIcon,
} from "@/components/PixelIcons";
import type { Post } from "@/lib/posts";

interface SidebarProps {
  popularPosts: Post[];
}

const FALLBACK_POPULAR = [
  {
    title: "ChatGPT 무료 vs 유료, 뭐가 다를까?",
    href: "/category/ai-tools",
  },
  {
    title: "윈도우 부팅 안 될 때 해결법",
    href: "/category/pc-troubleshoot",
  },
  {
    title: "생산성 높이는 무료 프로그램 5가지",
    href: "/category/software-tips",
  },
];

export function Sidebar({ popularPosts }: SidebarProps) {
  const rankedItems =
    popularPosts.length > 0
      ? popularPosts.slice(0, 3).map((post) => ({
          title: post.title,
          href: `/blog/${encodeURIComponent(post.slug)}`,
        }))
      : FALLBACK_POPULAR;

  return (
    <aside aria-label="사이드바" className="space-y-6">
      {/* 첫 번째 영역: 블로그 소개 */}
      <section className="border border-[#DCE1F0] bg-white p-6 text-center">
        <div className="flex justify-center">
          <PixelBrowserClickIcon className="h-20 w-24" />
        </div>

        <p className="mt-3 text-2xl font-black italic tracking-tight">
          <span className="text-[#172BDB]">Pickle</span>
          <span className="text-[#FF625B]">Note</span>
        </p>

        <p className="mt-3 text-sm leading-6 text-[#2A3054]">
          필요한 정보를 픽하고,
          <br />
          클릭 한 번으로 해결하는
          <br />
          IT 실용 노트입니다.
        </p>
      </section>

      {/* 두 번째 영역: 인기글 (1~3위) */}
      <section className="border border-[#DCE1F0] bg-white p-5">
        <div className="flex items-center gap-2 border-b border-[#DCE1F0] pb-3">
          <PixelFlameIcon className="h-5 w-5 shrink-0" />
          <h2 className="text-lg font-extrabold tracking-tight text-[#11152F]">
            인기글
          </h2>
        </div>

        <ol className="mt-4 space-y-3.5">
          {rankedItems.map((item, idx) => (
            <li key={`${item.href}-${idx}`} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center bg-[#172BDB] text-xs font-extrabold text-white">
                {idx + 1}
              </span>
              <Link
                href={item.href}
                className="line-clamp-2 text-sm font-semibold leading-snug text-[#11152F] hover:text-[#172BDB] transition-colors"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {/* 사이드바 애드센스 광고 영역 */}
      <AdSlot slot="sidebar" />
    </aside>
  );
}
