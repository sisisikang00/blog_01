import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getPostBySlug, getPublishedPosts, getRedirectSlug } from "@/lib/posts";
import { getCategoryLabel } from "@/lib/categories";
import { PostContent } from "@/components/PostContent";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const post = await getPostBySlug(decodedSlug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://picklenote.vercel.app";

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
  const post = await getPostBySlug(decodedSlug);

  if (!post) {
    const redirectedSlug = await getRedirectSlug(decodedSlug);
    if (redirectedSlug) {
      permanentRedirect(`/blog/${encodeURIComponent(redirectedSlug)}`);
    }
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://picklenote.vercel.app";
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
    <article className="mx-auto max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mb-6">
        <Link
          href={`/category/${post.category}`}
          className="text-xs font-semibold text-blue-600 hover:underline"
        >
          {getCategoryLabel(post.category)}
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold leading-snug text-neutral-900 sm:text-3xl">
          {post.title}
        </h1>
        <div className="mt-3 flex items-center gap-3 text-xs text-neutral-500">
          <time dateTime={post.created_at}>
            작성일: {new Date(post.created_at).toLocaleDateString("ko-KR")}
          </time>
          {post.updated_at !== post.created_at && (
            <time dateTime={post.updated_at}>
              수정일: {new Date(post.updated_at).toLocaleDateString("ko-KR")}
            </time>
          )}
        </div>
      </div>

      {post.thumbnail && (
        <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-xl bg-neutral-100">
          <Image
            src={post.thumbnail}
            alt={post.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        </div>
      )}

      <PostContent content={post.content} />

      {post.tags && post.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-2 border-t border-neutral-200 pt-6">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-600"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
