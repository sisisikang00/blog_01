"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "picklenote_visit_counted";

/**
 * 일반 방문자(비-관리자 페이지) 접속 시 브라우저 세션당 1회 방문자 수를 기록합니다.
 */
export function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, "1");
      fetch("/api/visit", { method: "POST", keepalive: true }).catch(() => {});
    } catch {
      // sessionStorage 차단 환경 무시
    }
  }, [pathname]);

  return null;
}
