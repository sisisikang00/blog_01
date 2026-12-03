"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { CATEGORIES } from "@/lib/categories";
import type { PixabayImage } from "@/lib/pixabay";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export default function AdminPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [keyword, setKeyword] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].slug);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [tags, setTags] = useState("");
  const [published, setPublished] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [pixabayQuery, setPixabayQuery] = useState("");
  const [pixabayImages, setPixabayImages] = useState<PixabayImage[]>([]);
  const [pixabayLoading, setPixabayLoading] = useState(false);

  const [visitStats, setVisitStats] = useState<{
    today: number;
    total: number;
    recent: Array<{ visit_date: string; count: number }>;
  } | null>(null);
  const [visitError, setVisitError] = useState<string | null>(null);
  const [visitLoading, setVisitLoading] = useState(false);

  async function fetchVisitStats() {
    setVisitLoading(true);
    setVisitError(null);
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch("/api/visit", { headers: authHeaders });
      const data = await res.json();
      if (!res.ok) {
        setVisitError(data.error || "방문자 통계를 불러오지 못했습니다.");
      } else {
        setVisitStats(data);
      }
    } catch {
      setVisitError("방문자 통계 요청 중 오류가 발생했습니다.");
    } finally {
      setVisitLoading(false);
    }
  }

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      const emailFound = data.user?.email ?? null;
      setUserEmail(emailFound);
      if (emailFound) {
        fetchVisitStats();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return setMessage("Supabase 환경변수가 설정되지 않았습니다.");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setMessage(`로그인 실패: ${error.message}`);
    setUserEmail(data.user?.email ?? null);
    setMessage("");
    fetchVisitStats();
  }

  async function getAuthHeaders(): Promise<Record<string, string>> {
    if (!supabase) return {};
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async function handleGenerateAi() {
    if (!keyword.trim()) return setMessage("AI 초안을 생성할 틈새 키워드를 입력하세요.");
    setLoading(true);
    setMessage("EXAONE으로 초안을 작성하고 있습니다...");
    try {
      const catObj = CATEGORIES.find((c) => c.slug === category);
      const authHeaders = await getAuthHeaders();
      const res = await fetch("/admin/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        body: JSON.stringify({ keyword, categoryName: catObj?.name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setContent(data.content);
      if (!title) setTitle(keyword);
      if (!slug) setSlug(keyword.trim().replace(/\s+/g, "-"));
      if (!excerpt) setExcerpt(data.content.replace(/[#*]/g, "").slice(0, 140));
      setMessage("초안 생성이 완료되었습니다. 내용을 검수한 뒤 발행하세요.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "생성 실패");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearchPixabay() {
    const q = (pixabayQuery || keyword || title).trim();
    if (!q) return setMessage("Pixabay에서 검색할 이미지 키워드를 입력하세요.");
    setPixabayLoading(true);
    setMessage("");
    try {
      const authHeaders = await getAuthHeaders();
      const res = await fetch(`/admin/api/pixabay?q=${encodeURIComponent(q)}`, {
        headers: authHeaders,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPixabayImages(data.images || []);
      if (!data.images || data.images.length === 0) {
        setMessage("검색 결과가 없습니다. 영문 키워드로도 검색해 보세요.");
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "이미지 검색 실패");
    } finally {
      setPixabayLoading(false);
    }
  }

  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return setMessage("Supabase 환경변수가 필요합니다.");
    setLoading(true);
    const { error } = await supabase.from("posts").insert({
      title,
      slug: slug.trim().replace(/\s+/g, "-"),
      category,
      excerpt,
      content,
      thumbnail: thumbnail || null,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      published,
    });
    setLoading(false);
    if (error) return setMessage(`저장 실패: ${error.message}`);
    setMessage("글이 성공적으로 저장되었습니다!");
  }

  if (!userEmail) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-neutral-200 p-6">
        <h1 className="text-xl font-bold">픽클노트 관리자 로그인</h1>
        <form onSubmit={handleLogin} className="mt-4 space-y-3">
          <input
            type="email"
            placeholder="관리자 이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            required
          />
          <input
            type="password"
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            required
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-neutral-900 py-2 text-sm font-semibold text-white"
          >
            로그인
          </button>
        </form>
        {message && <p className="mt-3 text-xs text-red-600">{message}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">새 가이드 작성 ({userEmail})</h1>
        <button
          onClick={() => supabase?.auth.signOut().then(() => setUserEmail(null))}
          className="text-xs text-neutral-500 underline"
        >
          로그아웃
        </button>
      </div>

      <div className="rounded-xl bg-blue-50 p-4">
        <p className="text-xs font-semibold text-blue-900">EXAONE AI 초안 자동 생성</p>
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder="예: 크롬 하드웨어 가속 끄기 검은화면 해결"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            className="flex-1 rounded-lg border border-blue-200 bg-white px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={handleGenerateAi}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            초안 생성
          </button>
        </div>
      </div>

      <form onSubmit={handleSavePost} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">카테고리</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold">URL 주소 (slug)</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="크롬-하드웨어-가속-끄기"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold">글 제목 (H1)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">요약 설명 (SEO Description)</label>
          <input
            type="text"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            required
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold">썸네일 이미지 URL (Pixabay 검색 지원)</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={pixabayQuery}
              onChange={(e) => setPixabayQuery(e.target.value)}
              placeholder="Pixabay 검색어 (예: laptop, ai, office)"
              className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={handleSearchPixabay}
              disabled={pixabayLoading}
              className="rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {pixabayLoading ? "검색 중..." : "Pixabay 검색"}
            </button>
          </div>
          {pixabayImages.length > 0 && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              {pixabayImages.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setThumbnail(img.largeImageURL || img.webformatURL)}
                  className={`overflow-hidden rounded-lg border-2 transition ${
                    thumbnail === (img.largeImageURL || img.webformatURL)
                      ? "border-emerald-600"
                      : "border-transparent hover:border-neutral-400"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.previewURL}
                    alt={img.tags}
                    className="h-20 w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          <input
            type="url"
            value={thumbnail}
            onChange={(e) => setThumbnail(e.target.value)}
            placeholder="https://..."
            className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">본문 (## 소제목, ### 세부항목)</label>
          <textarea
            rows={14}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="mt-1 w-full rounded-lg border border-neutral-300 p-3 font-mono text-sm"
            required
          />
        </div>

        <div className="flex items-center justify-between">
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="태그 (쉼표로 구분: 크롬, 윈도우11, 오류해결)"
            className="w-2/3 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
            />
            바로 공개
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-neutral-900 py-3 text-sm font-bold text-white"
        >
          글 저장 및 발행
        </button>
      </form>

      {message && <p className="text-sm font-medium text-blue-700">{message}</p>}

      {/* 글쓰기 아래 방문자 통계 영역 (관리자 전용) */}
      <section className="mt-10 border border-[#DCE1F0] bg-white p-6">
        <div className="flex items-center justify-between border-b border-[#DCE1F0] pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-5 w-1.5 bg-[#172BDB]" />
            <h2 className="text-lg font-extrabold text-[#11152F]">
              방문자 통계
            </h2>
          </div>
          <button
            type="button"
            onClick={fetchVisitStats}
            disabled={visitLoading}
            className="border border-[#172BDB] bg-white px-3 py-1 text-xs font-bold text-[#172BDB] hover:bg-[#172BDB] hover:text-white disabled:opacity-50"
          >
            {visitLoading ? "불러오는 중..." : "새로고침"}
          </button>
        </div>

        {visitError ? (
          <p className="mt-4 border border-[#F6D5D4] bg-[#FFF0F0] p-3 text-xs font-medium text-[#D93B35]">
            {visitError}
          </p>
        ) : visitStats ? (
          <div className="mt-4 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-[#DCE1F0] bg-[#F3F5FF] p-4">
                <p className="text-xs font-bold text-[#4B5274]">오늘 방문자 (KST)</p>
                <p className="mt-1 text-3xl font-black text-[#172BDB]">
                  {visitStats.today.toLocaleString("ko-KR")}
                  <span className="ml-1 text-sm font-bold text-[#4B5274]">명</span>
                </p>
              </div>
              <div className="border border-[#DCE1F0] bg-[#FFF0F0] p-4">
                <p className="text-xs font-bold text-[#4B5274]">누적 전체 방문자</p>
                <p className="mt-1 text-3xl font-black text-[#FF625B]">
                  {visitStats.total.toLocaleString("ko-KR")}
                  <span className="ml-1 text-sm font-bold text-[#4B5274]">명</span>
                </p>
              </div>
            </div>

            {visitStats.recent.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold text-[#4B5274]">
                  최근 7일 일별 방문자
                </p>
                <table className="w-full border-collapse border border-[#DCE1F0] text-sm">
                  <thead>
                    <tr className="bg-[#F3F5FF] text-left text-xs text-[#4B5274]">
                      <th className="border-b border-[#DCE1F0] px-3 py-2">날짜</th>
                      <th className="border-b border-[#DCE1F0] px-3 py-2 text-right">
                        방문자 수
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitStats.recent.map((row) => (
                      <tr key={row.visit_date} className="border-b border-[#DCE1F0]">
                        <td className="px-3 py-2 font-medium text-[#11152F]">
                          {row.visit_date}
                        </td>
                        <td className="px-3 py-2 text-right font-bold text-[#172BDB]">
                          {row.count.toLocaleString("ko-KR")}명
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#7A81A3]">
            방문자 통계를 불러오는 중입니다...
          </p>
        )}
      </section>
    </div>
  );
}
