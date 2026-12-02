import React from "react";

interface AdSlotProps {
  slot: "below-hero" | "in-feed" | "article-mid" | "sidebar";
  className?: string;
}

const SLOT_CONFIG: Record<
  AdSlotProps["slot"],
  { label: string; minHeight: string }
> = {
  "below-hero": {
    label: "AD · 메인 배너 하단 광고 영역",
    minHeight: "min-h-[90px]",
  },
  "in-feed": {
    label: "AD · 최신 글 인피드 광고 영역",
    minHeight: "min-h-[96px]",
  },
  "article-mid": {
    label: "AD · 본문 중간 광고 영역",
    minHeight: "min-h-[110px]",
  },
  sidebar: {
    label: "AD · 사이드바 광고 영역",
    minHeight: "min-h-[250px]",
  },
};

/**
 * 애드센스 광고 배치 전용 직각 컨테이너
 * 추후 Google AdSense 승인 후 내부에 <ins className="adsbygoogle" /> 코드를 삽입하면 레이아웃 흔들림(CLS) 없이 표시됩니다.
 */
export function AdSlot({ slot, className = "" }: AdSlotProps) {
  const cfg = SLOT_CONFIG[slot];

  return (
    <aside
      aria-label={cfg.label}
      data-ad-slot={slot}
      className={`flex w-full items-center justify-center border border-dashed border-[#DCE1F0] bg-[#FAFBFD] px-4 py-3 text-center ${cfg.minHeight} ${className}`}
    >
      <span className="text-[11px] font-medium tracking-wider text-[#8C93B0]">
        {cfg.label}
      </span>
    </aside>
  );
}
