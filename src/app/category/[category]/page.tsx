import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPostsByCategory } from "@/lib/posts";
import { CATEGORIES, getCategoryLabel } from "@/lib/categories";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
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
  const posts = await getPostsByCategory(decoded);
  const meta = CATEGORIES.find((c) => c.slug === decoded);

  return (
    <div className="space-y-6">
      <div className="border-b border-neutral-200 pb-4">
        <h1 className="text-2xl font-bold text-neutral-900">{getCategoryLabel(decoded)}</h1>
        {meta && <p className="mt-1 text-sm text-neutral-600">{meta.description}</p>}
      </div>

      {posts.length === 0 ? (
        <p className="py-12 text-center text-sm text-neutral-500">
          이 카테고리에 아직 등록된 글이 없습니다.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="overflow-hidden rounded-xl border border-neutral-200"
            >
              <Link href={`/blog/${encodeURIComponent(post.slug)}`} className="block">
                {post.thumbnail && (
                  <div className="relative aspect-video w-full bg-neutral-100">
                    <Image
                      src={post.thumbnail}
                      alt={post.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 50vw"
                    />
                  </div>
                )}
                <div className="p-5">
                  <h2 className="text-lg font-bold text-neutral-900">{post.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-600">{post.excerpt}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
