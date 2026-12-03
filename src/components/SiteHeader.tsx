"use client";

import React, { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { CATEGORIES } from "@/lib/categories";
import {
  PixelAiChipIcon,
  PixelCloseIcon,
  PixelFolderIcon,
  PixelHomeIcon,
  PixelMenuIcon,
  PixelMonitorGearIcon,
  PixelSearchIcon,
} from "@/components/PixelIcons";

function CategoryMenuIcon({ slug }: { slug: string }) {
  if (slug === "ai-tools") {
    return <PixelAiChipIcon className="h-4 w-4 shrink-0" />;
  }
  if (slug === "pc-troubleshoot") {
    return <PixelMonitorGearIcon className="h-4 w-4 shrink-0" />;
  }
  return <PixelFolderIcon className="h-4 w-4 shrink-0" />;
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const isHome = pathname === "/";

  // 관리자 로그인 세션이 있을 때만 '관리자 글쓰기' 메뉴 표시 (일반 방문자에게는 미노출)
  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    let cleanUrl = url;
    try {
      cleanUrl = new URL(url).origin;
    } catch {
      cleanUrl = url;
    }

    const supabase = createClient(cleanUrl, key);
    supabase.auth.getSession().then(({ data }) => {
      setIsAdminLoggedIn(Boolean(data.session?.user));
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdminLoggedIn(Boolean(session?.user));
    });

    return () => subscription.unsubscribe();
  }, []);

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  return (
    <header className="sticky top-0 z-30 bg-white">
      {/* A. 상단 헤더 (높이 PC 약 116px, 흰색 배경, 하단 얇은 구분선) */}
      <div className="border-b border-[#DCE1F0]">
        <div className="mx-auto flex h-[84px] max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:h-[116px] lg:px-8">
          {/* 왼쪽: PickleNote 원본 로고 (비율 유지, 임의 변형 금지) */}
          <Link
            href="/"
            aria-label="PickleNote 홈으로 이동"
            className="flex items-center gap-3 focus:outline-none"
          >
            <Image
              src="/images/picklenote-logo.jpg"
              alt="PickleNote PICK + CLICK 로고"
              width={108}
              height={108}
              priority
              className="h-[72px] w-auto object-contain lg:h-[104px]"
            />
          </Link>

          {/* 오른쪽: 검색 아이콘 + 햄버거 메뉴 */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="검색 열기"
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center border border-transparent hover:border-[#DCE1F0] hover:bg-[#F3F5FF] transition-colors"
            >
              {searchOpen ? (
                <PixelCloseIcon className="h-6 w-6" />
              ) : (
                <PixelSearchIcon className="h-6 w-6" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setSearchOpen(false);
              }}
              aria-label="전체 메뉴 열기"
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center border border-transparent hover:border-[#DCE1F0] hover:bg-[#F3F5FF] transition-colors"
            >
              {menuOpen ? (
                <PixelCloseIcon className="h-6 w-6" />
              ) : (
                <PixelMenuIcon className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 검색 바 드롭다운 */}
      {searchOpen && (
        <div className="border-b border-[#DCE1F0] bg-[#F3F5FF]">
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto flex max-w-[1320px] items-center gap-2 px-4 py-3 sm:px-6 lg:px-8"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="AI 툴, 윈도우 오류, 생산성 키워드를 입력하세요..."
              autoFocus
              className="h-11 flex-1 border border-[#172BDB] bg-white px-4 text-sm text-[#11152F] outline-none placeholder:text-[#7A81A3]"
            />
            <button
              type="submit"
              className="h-11 bg-[#172BDB] px-5 text-sm font-bold text-white hover:bg-[#0F1FA8] transition-colors"
            >
              검색
            </button>
          </form>
        </div>
      )}

      {/* 햄버거 전체 메뉴 드롭다운 (관리자 글쓰기는 로그인한 본인에게만 표시) */}
      {menuOpen && (
        <div className="border-b border-[#172BDB] bg-white">
          <div className="mx-auto max-w-[1320px] px-4 py-4 sm:px-6 lg:px-8">
            <div
              className={`grid gap-2 sm:grid-cols-2 ${
                isAdminLoggedIn ? "lg:grid-cols-5" : "lg:grid-cols-4"
              }`}
            >
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 border border-[#DCE1F0] px-4 py-3 text-sm font-bold text-[#11152F] hover:border-[#172BDB] hover:bg-[#F3F5FF]"
              >
                <PixelHomeIcon className="h-4 w-4" />
                HOME
              </Link>
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 border border-[#DCE1F0] px-4 py-3 text-sm font-bold text-[#11152F] hover:border-[#172BDB] hover:bg-[#F3F5FF]"
                >
                  <CategoryMenuIcon slug={cat.slug} />
                  {cat.name}
                </Link>
              ))}
              {isAdminLoggedIn && (
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center border border-[#172BDB] bg-[#172BDB] px-4 py-3 text-sm font-bold text-white hover:bg-[#0F1FA8]"
                >
                  관리자 글쓰기
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* B. 카테고리 네비게이션 (PC에서 4등분 균등 배치로 가로 전체 꽉 채움, 세로 구분선, 코랄 활성 밑줄) */}
      <nav
        aria-label="카테고리 네비게이션"
        className="border-b border-[#DCE1F0] bg-white"
      >
        <div className="mx-auto max-w-[1320px] overflow-x-auto px-4 sm:px-6 lg:px-8">
          <ul className="flex min-w-max items-stretch sm:grid sm:min-w-0 sm:w-full sm:grid-cols-4">
            <li className="flex items-center">
              <Link
                href="/"
                aria-label="HOME"
                className={`relative flex h-14 w-full items-center justify-center gap-2 px-5 text-[15px] font-bold tracking-tight text-[#11152F] hover:bg-[#F3F5FF] hover:text-[#172BDB] transition-colors ${
                  isHome ? "text-[#172BDB]" : ""
                }`}
              >
                <PixelHomeIcon className="h-5 w-5" />
                <span>HOME</span>
                {isHome && (
                  <span className="absolute right-6 bottom-0 left-6 h-[3px] bg-[#FF625B]" />
                )}
              </Link>
            </li>

            {CATEGORIES.map((cat) => {
              const active = pathname === `/category/${cat.slug}`;
              return (
                <li
                  key={cat.slug}
                  className="flex items-center before:h-5 before:w-[1px] before:shrink-0 before:bg-[#DCE1F0]"
                >
                  <Link
                    href={`/category/${cat.slug}`}
                    className={`relative flex h-14 w-full items-center justify-center gap-2 px-5 text-[15px] font-bold tracking-tight text-[#11152F] hover:bg-[#F3F5FF] hover:text-[#172BDB] transition-colors ${
                      active ? "text-[#172BDB]" : ""
                    }`}
                  >
                    <CategoryMenuIcon slug={cat.slug} />
                    <span>{cat.name}</span>
                    {active && (
                      <span className="absolute right-6 bottom-0 left-6 h-[3px] bg-[#FF625B]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
