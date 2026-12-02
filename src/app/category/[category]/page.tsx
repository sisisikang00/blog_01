import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { PostCard } from "@/components/PostCard";
import { Sidebar } from "@/components/Sidebar";
import { CATEGORIES, getCategoryLabel } from "@/lib/categories";
import { getPopularPosts, getPostsByCategory } from "@/lib/posts";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  const label = getCategoryLabel(decoded);
  return {
    title: `${label} 가이드 목록`,
    description: `픽클노트의 ${label} 관련 최신 해결 방법과 활용 가이드 모음입니다.`,
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  const [posts, popularPosts] = await Promise.all([
    getPostsByCategory(decoded),
    getPopularPosts(3),
  ]);
  const meta = CATEGORIES.find((c) => c.slug === decoded);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(270px,1fr)]">
      <div className="min-w-0 space-y-6">
        <header className="border border-[#DCE1F0] bg-[#F3F5FF] p-6">
          <div className="flex items-center gap-2 text-xs font-bold text-[#172BDB]">
            <Link href="/" className="hover:underline">
              HOME
            </Link>
            <span aria-hidden="true">/</span>
            <span>{getCategoryLabel(decoded)}</span>
          </div>
          <h1 className="mt-2 text-2xl font-black text-[#11152F] sm:text-3xl">
            {getCategoryLabel(decoded)}
          </h1>
          {meta && (
            <p className="mt-2 text-sm text-[#4B5274]">{meta.description}</p>
          )}
        </header>

        <AdSlot slot="below-hero" />

        {posts.length === 0 ? (
          <div className="border border-[#DCE1F0] bg-white px-6 py-14 text-center">
            <p className="text-sm font-semibold text-[#4B5274]">
              이 카테고리에 아직 공개된 글이 없습니다.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block bg-[#172BDB] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0F1FA8]"
            >
              홈으로 돌아가기
            </Link>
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
