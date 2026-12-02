import React from "react";

/**
 * 레퍼런스 홈페이지 메인 히어로 배너 우측 그래픽:
 * - 뒤쪽 브라우저 창 + 앞쪽 노트북 일러스트(픽셀 스마일) + 클릭 커서 + 코랄 클릭 강조 효과 + 픽셀 별 장식
 */
export function HeroGraphic() {
  return (
    <svg
      viewBox="0 0 420 250"
      fill="none"
      role="img"
      aria-label="픽클노트 노트북과 브라우저 클릭 일러스트"
      className="h-auto w-full max-w-[380px] select-none"
    >
      {/* 좌측 상단 픽셀 별 */}
      <path
        d="M52 40L57 55L72 60L57 65L52 80L47 65L32 60L47 55L52 40Z"
        fill="#172BDB"
      />

      {/* 좌측 하단 미세 픽셀 체커 장식 */}
      <g fill="#C6D0FA">
        <rect x="20" y="182" width="8" height="8" />
        <rect x="36" y="182" width="8" height="8" />
        <rect x="28" y="190" width="8" height="8" />
        <rect x="12" y="198" width="8" height="8" />
        <rect x="28" y="198" width="8" height="8" />
        <rect x="20" y="206" width="8" height="8" />
      </g>

      {/* 우측 상단 미세 픽셀 체커 장식 */}
      <g fill="#C6D0FA">
        <rect x="112" y="24" width="8" height="8" />
        <rect x="128" y="24" width="8" height="8" />
        <rect x="120" y="32" width="8" height="8" />
        <rect x="136" y="32" width="8" height="8" />
      </g>

      {/* 뒤쪽 브라우저 창 */}
      <rect
        x="196"
        y="26"
        width="184"
        height="136"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="6"
      />
      {/* 브라우저 상단 타이틀바 */}
      <rect x="196" y="26" width="184" height="24" fill="#172BDB" />
      <rect x="210" y="34" width="8" height="8" fill="#FFFFFF" />
      <rect x="226" y="34" width="8" height="8" fill="#FFFFFF" />
      <rect x="242" y="34" width="8" height="8" fill="#FFFFFF" />

      {/* 앞쪽 노트북 화면 */}
      <rect
        x="86"
        y="74"
        width="216"
        height="132"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="7"
      />
      {/* 노트북 웹캠 점 */}
      <rect x="190" y="82" width="8" height="5" fill="#172BDB" />

      {/* 노트북 화면 속 픽셀 스마일 */}
      <rect x="166" y="118" width="8" height="16" fill="#172BDB" />
      <rect x="210" y="118" width="8" height="16" fill="#172BDB" />
      <rect x="176" y="142" width="8" height="8" fill="#172BDB" />
      <rect x="184" y="150" width="16" height="8" fill="#172BDB" />
      <rect x="200" y="142" width="8" height="8" fill="#172BDB" />

      {/* 노트북 하단 베이스(키보드 데크) */}
      <rect x="44" y="204" width="300" height="16" fill="#172BDB" />
      <rect x="166" y="208" width="56" height="6" fill="#FFFFFF" />

      {/* 코랄 클릭 강조 효과 (5방향 방사형 픽셀 바) */}
      <g fill="#FF625B">
        <rect x="256" y="118" width="7" height="20" />
        <rect x="228" y="130" width="7" height="18" transform="rotate(-40 228 130)" />
        <rect x="282" y="134" width="7" height="18" transform="rotate(40 282 134)" />
        <rect x="220" y="160" width="18" height="7" />
        <rect x="292" y="156" width="18" height="7" />
      </g>

      {/* 클릭 마우스 커서 */}
      <path
        d="M256 156L322 192L294 202L308 232L290 240L276 210L256 228V156Z"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="6"
        strokeLinejoin="miter"
      />

      {/* 우측 하단 작은 픽셀 별 */}
      <path
        d="M378 186L382 198L394 202L382 206L378 218L374 206L362 202L374 198L378 186Z"
        fill="#172BDB"
      />
    </svg>
  );
}
