import { createClient } from "@supabase/supabase-js";

/**
 * 관리자 전용 API 라우트 보호:
 * 요청 헤더의 Supabase Bearer 토큰을 서버에서 검증해 비로그인 외부 호출(API 키 악용)을 차단합니다.
 */
export async function verifyAdminRequest(req: Request): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return false;

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";
  if (!token) return false;

  const supabase = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  return !error && Boolean(data.user);
}
