import { NextResponse, type NextRequest } from "next/server";

/**
 * 1) /blog/[slug] 요청 시 slug_redirects 테이블을 조회해 변경된 slug라면 HTTP 301 영구 리다이렉트
 * 2) /admin 경로에 X-Robots-Tag: noindex, nofollow 헤더 추가 (검색 노출 차단)
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/admin")) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (pathname.startsWith("/blog/") && supabaseUrl && supabaseAnonKey) {
    const rawSegment = pathname.slice("/blog/".length).split("/")[0];
    if (rawSegment) {
      let decodedOldSlug = rawSegment;
      try {
        decodedOldSlug = decodeURIComponent(rawSegment);
      } catch {
        // ignore invalid encoding
      }

      try {
        const restUrl = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/slug_redirects?old_slug=eq.${encodeURIComponent(
          decodedOldSlug
        )}&select=new_slug&limit=1`;

        const res = await fetch(restUrl, {
          headers: {
            apikey: supabaseAnonKey,
            Authorization: `Bearer ${supabaseAnonKey}`,
          },
          cache: "no-store",
        });

        if (res.ok) {
          const rows = (await res.json()) as Array<{ new_slug?: string }>;
          const targetSlug = rows[0]?.new_slug;
          if (targetSlug && targetSlug !== decodedOldSlug) {
            const redirectUrl = request.nextUrl.clone();
            redirectUrl.pathname = `/blog/${encodeURIComponent(targetSlug)}`;
            return NextResponse.redirect(redirectUrl, 301);
          }
        }
      } catch {
        // fallback to page handler
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/blog/:path*", "/admin/:path*"],
};
