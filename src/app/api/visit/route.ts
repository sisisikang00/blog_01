import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAdminRequest } from "@/lib/admin-auth";

function getServiceSupabase() {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!rawUrl || !serviceKey) return null;

  let cleanUrl = rawUrl;
  try {
    cleanUrl = new URL(rawUrl).origin;
  } catch {
    cleanUrl = rawUrl;
  }

  return createClient(cleanUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getKstDateString(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

/**
 * POST /api/visit : 일반 방문자 1회 집계 (KST 날짜 기준)
 */
export async function POST() {
  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  const today = getKstDateString();

  const { data: existing, error: selectErr } = await supabase
    .from("daily_visits")
    .select("count")
    .eq("visit_date", today)
    .maybeSingle();

  if (selectErr) {
    return NextResponse.json({ ok: false }, { status: 200 });
  }

  const nextCount = (existing?.count ?? 0) + 1;

  await supabase.from("daily_visits").upsert(
    {
      visit_date: today,
      count: nextCount,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "visit_date" }
  );

  return NextResponse.json({ ok: true });
}

/**
 * GET /api/visit : 관리자 전용 방문자 통계 조회 (오늘 / 누적 / 최근 7일)
 */
export async function GET(req: Request) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json(
      { error: "관리자 로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const supabase = getServiceSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase Service Role Key가 설정되지 않았습니다." },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .from("daily_visits")
    .select("visit_date, count")
    .order("visit_date", { ascending: false });

  if (error) {
    return NextResponse.json(
      {
        error:
          "daily_visits 테이블이 아직 생성되지 않았습니다. Supabase SQL Editor에서 daily_visits 생성 SQL을 실행해 주세요.",
      },
      { status: 404 }
    );
  }

  const rows = (data ?? []) as Array<{ visit_date: string; count: number }>;
  const todayStr = getKstDateString();
  const today = rows.find((r) => r.visit_date === todayStr)?.count ?? 0;
  const total = rows.reduce((sum, r) => sum + (Number(r.count) || 0), 0);
  const recent = rows.slice(0, 7);

  return NextResponse.json({ today, total, recent });
}
