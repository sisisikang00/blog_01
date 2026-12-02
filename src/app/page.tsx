import Image from "next/image";
import Link from "next/link";
import { getPublishedPosts } from "@/lib/posts";
import { CATEGORIES, getCategoryLabel } from "@/lib/categories";

export const revalidate = 3600;

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-neutral-50 p-6">
        <h1 className="text-2xl font-bold text-neutral-900">
          픽클노트 — IT·AI 툴·소프트웨어 해결 가이드
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          실무에서 바로 쓰는 AI 도구 설정, PC 오류 해결법, 생산성 프로그램 팁을 정리합니다.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="rounded-full border border-neutral-300 bg-white px-3 py-1 text-xs font-medium text-neutral-700 hover:border-neutral-900"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {posts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 p-10 text-center text-sm text-neutral-500">
          아직 발행된 글이 없습니다. 우측 상단 <strong>글쓰기</strong>에서 첫 번째 가이드를 작성해 보세요.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.id}
              className="overflow-hidden rounded-xl border border-neutral-200 transition hover:border-neutral-400"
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
                  <span className="text-xs font-semibold text-blue-600">
                    {getCategoryLabel(post.category)}
                  </span>
                  <h2 className="mt-1 line-clamp-2 text-lg font-bold text-neutral-900">
                    {post.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-600">{post.excerpt}</p>
                  <time className="mt-3 block text-xs text-neutral-400">
                    {new Date(post.created_at).toLocaleDateString("ko-KR")}
                  </time>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
