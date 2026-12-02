import React from "react";

interface AdSlotProps {
  slot: "below-hero" | "in-feed" | "article-mid" | "sidebar";
  className?: string;
}

/**
 * 애드센스 승인 전에는 화면에 아무것도 렌더링하지 않습니다.
 * 승인 후 NEXT_PUBLIC_ADSENSE_CLIENT 환경변수를 설정하고 광고 스크립트를 연결하면 활성화됩니다.
 */
export function AdSlot({ slot, className = "" }: AdSlotProps) {
  const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  if (!adsenseClient) {
    return null;
  }

  return (
    <aside
      aria-label="광고"
      data-ad-slot={slot}
      data-ad-client={adsenseClient}
      className={`w-full ${className}`}
    />
  );
}
