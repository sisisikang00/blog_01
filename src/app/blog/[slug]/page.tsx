import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { PostContent } from "@/components/PostContent";
import { formatDotDate } from "@/components/PostCard";
import { Sidebar } from "@/components/Sidebar";
import { getCategoryLabel } from "@/lib/categories";
import {
  getPopularPosts,
  getPostBySlug,
  getPublishedPosts,
  getRedirectSlug,
} from "@/lib/posts";

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const post = await getPostBySlug(decodedSlug);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://picklenote.vercel.app";

  if (!post) {
    return { title: "글을 찾을 수 없습니다" };
  }

  const canonicalUrl = `${siteUrl}/blog/${encodeURIComponent(post.slug)}`;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "article",
      locale: "ko_KR",
      title: post.title,
      description: post.excerpt,
      url: canonicalUrl,
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      images: post.thumbnail ? [{ url: post.thumbnail, alt: post.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: post.thumbnail ? [post.thumbnail] : [],
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const [post, popularPosts] = await Promise.all([
    getPostBySlug(decodedSlug),
    getPopularPosts(3),
  ]);

  if (!post) {
    const redirectedSlug = await getRedirectSlug(decodedSlug);
    if (redirectedSlug) {
      permanentRedirect(`/blog/${encodeURIComponent(redirectedSlug)}`);
    }
    notFound();
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://picklenote.vercel.app";
  const siteName = "픽클노트";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.thumbnail ? [post.thumbnail] : [],
    datePublished: post.created_at,
    dateModified: post.updated_at,
    author: { "@type": "Organization", name: siteName },
    publisher: { "@type": "Organization", name: siteName },
    mainEntityOfPage: `${siteUrl}/blog/${encodeURIComponent(post.slug)}`,
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(270px,1fr)]">
      <article className="min-w-0 border border-[#DCE1F0] bg-white p-5 sm:p-8 lg:p-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />

        {/* 브레드크럼 & 카테고리 */}
        <nav
          aria-label="현재 위치"
          className="mb-4 flex items-center gap-2 text-xs font-bold text-[#4B5274]"
        >
          <Link href="/" className="hover:text-[#172BDB]">
            HOME
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={`/category/${post.category}`}
            className="text-[#172BDB] hover:underline"
          >
            {getCategoryLabel(post.category)}
          </Link>
        </nav>

        {/* 페이지 내 유일한 H1 */}
        <header className="border-b border-[#DCE1F0] pb-6">
          <span className="inline-block bg-[#172BDB] px-2.5 py-1 text-xs font-bold text-white">
            {getCategoryLabel(post.category)}
          </span>
          <h1 className="mt-3 text-2xl font-black leading-snug tracking-tight text-[#11152F] sm:text-3xl">
            {post.title}
          </h1>
          {post.excerpt && (
            <p className="mt-3 text-sm leading-6 text-[#4B5274] sm:text-base">
              {post.excerpt}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-[#7A81A3]">
            <time dateTime={post.created_at}>
              작성일 {formatDotDate(post.created_at)}
            </time>
            {post.updated_at !== post.created_at && (
              <time dateTime={post.updated_at}>
                수정일 {formatDotDate(post.updated_at)}
              </time>
            )}
          </div>
        </header>

        {/* 대표 썸네일 (직각 프레임 + 필수 alt) */}
        {post.thumbnail && (
          <figure className="relative my-7 aspect-video w-full overflow-hidden border border-[#DCE1F0] bg-[#F3F5FF]">
            <Image
              src={post.thumbnail}
              alt={`${post.title} 대표 이미지`}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 860px"
            />
          </figure>
        )}

        {/* 애드센스 본문 상단/중간 광고 슬롯 */}
        <AdSlot slot="article-mid" className="my-6" />

        {/* 본문 (H2 / H3 계층 유지) */}
        <PostContent content={post.content} hideImageUrl={post.thumbnail} />

        {/* 태그 목록 */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2.5 border-t border-[#DCE1F0] pt-6">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="border border-[#C5CEF5] bg-[#F3F5FF] px-3.5 py-2 text-sm font-bold text-[#11152F] hover:border-[#172BDB] hover:bg-[#172BDB] hover:text-white transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-8 border-t border-[#DCE1F0] pt-6">
          <Link
            href="/"
            className="inline-block border border-[#172BDB] bg-white px-4 py-2 text-xs font-bold text-[#172BDB] hover:bg-[#172BDB] hover:text-white transition-colors"
          >
            &larr; 전체 글 목록으로
          </Link>
        </div>
      </article>

      <div className="min-w-0">
        <Sidebar popularPosts={popularPosts} />
      </div>
    </div>
  );
}
