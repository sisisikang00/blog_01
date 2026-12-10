import { createClient } from "@supabase/supabase-js";

/** 이 사이트(피클노트)의 글만 보여 주기 위한 구분값. 같은 DB를 쓰는 다른 블로그(시트픽스 등)와 분리합니다. */
export const SITE_ID = "picklenote";

export interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  thumbnail: string | null;
  category: string;
  tags: string[];
  published: boolean;
  created_at: string;
  updated_at: string;
  site_id?: string;
}

export function getPublicSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey);
}

export async function getPublishedPosts(): Promise<Post[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Post[];
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .eq("category", category)
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as Post[];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const supabase = getPublicSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .maybeSingle();

  if (error || !data) return null;
  return data as Post;
}

export async function getRedirectSlug(oldSlug: string): Promise<string | null> {
  const supabase = getPublicSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("slug_redirects")
    .select("new_slug")
    .eq("old_slug", oldSlug)
    .maybeSingle();

  if (error || !data) return null;
  return data.new_slug as string;
}

/**
 * 인기글 조회 (추후 views 컬럼 확장 전까지는 최신 공개글 상위 N건 연동)
 */
export async function getPopularPosts(limit: number = 3): Promise<Post[]> {
  const supabase = getPublicSupabase();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("posts")
    .select("*")
    .eq("site_id", SITE_ID)
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return data as Post[];
}

/**
 * 검색어 기준 공개 게시글 검색 (제목·요약·본문·카테고리)
 */
export async function searchPublishedPosts(query: string): Promise<Post[]> {
  const posts = await getPublishedPosts();
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return posts;

  return posts.filter((post) => {
    const haystack = [
      post.title,
      post.excerpt,
      post.content,
      post.category,
      ...(post.tags || []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(trimmed);
  });
}
