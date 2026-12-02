import React from "react";
import Image from "next/image";
import Link from "next/link";
import { getCategoryLabel } from "@/lib/categories";
import {
  PixelAiChipIcon,
  PixelFolderIcon,
  PixelMonitorGearIcon,
} from "@/components/PixelIcons";

export interface PostCardItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  thumbnail: string | null;
  created_at: string;
  href?: string;
}

function getCategoryBadgeStyle(category: string): string {
  if (category === "pc-troubleshoot") {
    return "bg-[#FFE3E2] text-[#D93B35]";
  }
  if (category === "software-tips") {
    return "bg-[#DCF0FF] text-[#0B5EC7]";
  }
  return "bg-[#DCE4FF] text-[#172BDB]";
}

function getFallbackThumbStyle(category: string): {
  bg: string;
  icon: React.ReactNode;
} {
  if (category === "pc-troubleshoot") {
    return {
      bg: "bg-[#FFF0F0]",
      icon: <PixelMonitorGearIcon className="h-12 w-12" />,
    };
  }
  if (category === "software-tips") {
    return {
      bg: "bg-[#EBF3FF]",
      icon: <PixelFolderIcon className="h-12 w-12" />,
    };
  }
  return {
    bg: "bg-[#EEF1FF]",
    icon: <PixelAiChipIcon className="h-12 w-12" />,
  };
}

export function formatDotDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
}

export function PostCard({ post }: { post: PostCardItem }) {
  const href = post.href || `/blog/${encodeURIComponent(post.slug)}`;
  const fallback = getFallbackThumbStyle(post.category);

  return (
    <article className="group flex flex-col border border-[#DCE1F0] bg-white transition-colors hover:border-[#172BDB]">
      <Link href={href} className="flex flex-1 flex-col">
        {/* 동일 비율(16:10) 직각 썸네일 프레임 */}
        <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#DCE1F0] bg-[#F3F5FF]">
          {post.thumbnail ? (
            <Image
              src={post.thumbnail}
              alt={`${post.title} 대표 이미지`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className={`flex h-full w-full items-center justify-center ${fallback.bg}`}
            >
              {fallback.icon}
            </div>
          )}

          {/* 썸네일 좌측 하단 카테고리 뱃지 (레퍼런스 위치 반영, 직각) */}
          <span
            className={`absolute bottom-2.5 left-2.5 px-2.5 py-1 text-[11px] font-bold ${getCategoryBadgeStyle(
              post.category
            )}`}
          >
            {getCategoryLabel(post.category)}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <h3 className="line-clamp-2 text-[16px] font-bold leading-snug text-[#11152F] group-hover:text-[#172BDB] transition-colors">
            {post.title}
          </h3>
          <time
            dateTime={post.created_at}
            className="mt-3 block text-xs font-medium text-[#7A81A3]"
          >
            {formatDotDate(post.created_at)}
          </time>
        </div>
      </Link>
    </article>
  );
}
