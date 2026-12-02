import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/PostCard";
import { Sidebar } from "@/components/Sidebar";
import { getPopularPosts, searchPublishedPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  const query = q?.trim();
  return {
    title: query ? `'${query}' 검색 결과` : "전체 글 · 검색",
    description: query
      ? `픽클노트에서 '${query}' 관련 IT·AI 툴·PC 오류 해결 가이드를 검색한 결과입니다.`
      : "픽클노트의 전체 IT·AI 툴·소프트웨어 생산성 가이드를 검색하고 확인하세요.",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() || "";

  const [posts, popularPosts] = await Promise.all([
    searchPublishedPosts(query),
    getPopularPosts(3),
  ]);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(270px,1fr)]">
      <div className="min-w-0 space-y-6">
        <header className="border border-[#DCE1F0] bg-[#F3F5FF] p-6">
          <p className="text-xs font-extrabold tracking-widest text-[#172BDB]">
            PICK + CLICK SEARCH
          </p>
          <h1 className="mt-1 text-2xl font-black text-[#11152F]">
            {query ? `'${query}' 검색 결과` : "전체 글 목록"}
          </h1>
          <form
            action="/search"
            method="GET"
            className="mt-4 flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="search"
              name="q"
              defaultValue={query}
              placeholder="검색할 키워드를 입력하세요 (예: ChatGPT, 윈도우, 엑셀)"
              className="h-11 flex-1 border border-[#172BDB] bg-white px-4 text-sm text-[#11152F] outline-none"
            />
            <button
              type="submit"
              className="h-11 bg-[#172BDB] px-6 text-sm font-bold text-white hover:bg-[#0F1FA8]"
            >
              검색
            </button>
          </form>
        </header>

        <div className="flex items-center justify-between border-b border-[#DCE1F0] pb-2 text-sm text-[#4B5274]">
          <span>
            총 <strong className="text-[#172BDB]">{posts.length}</strong>개의 글
          </span>
          {query && (
            <Link href="/search" className="text-xs font-semibold hover:text-[#172BDB]">
              검색 초기화
            </Link>
          )}
        </div>

        {posts.length === 0 ? (
          <div className="border border-[#DCE1F0] bg-white px-6 py-14 text-center">
            <p className="text-base font-bold text-[#11152F]">
              검색 결과가 없습니다.
            </p>
            <p className="mt-2 text-sm text-[#4B5274]">
              다른 키워드로 검색하거나 상단 카테고리에서 가이드를 찾아보세요.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      <div className="min-w-0">
        <Sidebar popularPosts={popularPosts} />
      </div>
    </div>
  );
}
