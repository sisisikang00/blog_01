import React from "react";

interface IconProps {
  className?: string;
}

/** 홈 아이콘 (코발트 블루 픽셀 하우스) */
export function PixelHomeIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 3L3 11H6V20H10V14H14V20H18V11H21L12 3Z"
        fill="#172BDB"
      />
    </svg>
  );
}

/** AI 칩 아이콘 (AI 툴 활용) */
export function PixelAiChipIcon({ className = "w-9 h-9" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* 상하좌우 칩 핀 */}
      <rect x="11" y="2" width="2.5" height="5" fill="#172BDB" />
      <rect x="16.75" y="2" width="2.5" height="5" fill="#172BDB" />
      <rect x="22.5" y="2" width="2.5" height="5" fill="#172BDB" />
      <rect x="11" y="29" width="2.5" height="5" fill="#172BDB" />
      <rect x="16.75" y="29" width="2.5" height="5" fill="#172BDB" />
      <rect x="22.5" y="29" width="2.5" height="5" fill="#172BDB" />
      <rect x="2" y="11" width="5" height="2.5" fill="#172BDB" />
      <rect x="2" y="16.75" width="5" height="2.5" fill="#172BDB" />
      <rect x="2" y="22.5" width="5" height="2.5" fill="#172BDB" />
      <rect x="29" y="11" width="5" height="2.5" fill="#172BDB" />
      <rect x="29" y="16.75" width="5" height="2.5" fill="#172BDB" />
      <rect x="29" y="22.5" width="5" height="2.5" fill="#172BDB" />
      {/* 칩 외곽 */}
      <rect
        x="7"
        y="7"
        width="22"
        height="22"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="2.5"
      />
      {/* AI 텍스트 */}
      <path
        d="M11.5 23L14.5 13H16.8L19.8 23H17.4L16.8 20.8H14.5L13.9 23H11.5ZM14.9 18.8H16.4L15.65 15.8L14.9 18.8Z"
        fill="#172BDB"
      />
      <rect x="21.5" y="13" width="2.4" height="10" fill="#172BDB" />
    </svg>
  );
}

/** 모니터 + 톱니바퀴 아이콘 (PC·오류해결) */
export function PixelMonitorGearIcon({ className = "w-9 h-9" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* 모니터 프레임 */}
      <rect
        x="3"
        y="5"
        width="30"
        height="21"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="2.5"
      />
      {/* 스탠드 */}
      <rect x="15" y="26" width="6" height="4" fill="#172BDB" />
      <rect x="10" y="30" width="16" height="2.5" fill="#172BDB" />
      {/* 내부 톱니바퀴 */}
      <rect x="16.5" y="9.5" width="3" height="12" fill="#172BDB" />
      <rect x="12" y="14" width="12" height="3" fill="#172BDB" />
      <rect
        x="13.5"
        y="11"
        width="9"
        height="9"
        fill="#172BDB"
      />
      <rect x="16" y="13.5" width="4" height="4" fill="#FFFFFF" />
    </svg>
  );
}

/** 폴더 아이콘 (소프트웨어·생산성) */
export function PixelFolderIcon({ className = "w-9 h-9" }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 8H14L17 11.5H33V29H3V8Z"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="2.5"
      />
      <rect x="3" y="11.5" width="30" height="2" fill="#172BDB" />
    </svg>
  );
}

/** 검색 돋보기 아이콘 */
export function PixelSearchIcon({ className = "w-6 h-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3.5"
        y="3.5"
        width="12"
        height="12"
        stroke="#172BDB"
        strokeWidth="2.2"
      />
      <path
        d="M15.5 15.5L20.5 20.5"
        stroke="#172BDB"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** 햄버거 메뉴 아이콘 */
export function PixelMenuIcon({ className = "w-6 h-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="5" width="18" height="2.4" fill="#172BDB" />
      <rect x="3" y="10.8" width="18" height="2.4" fill="#172BDB" />
      <rect x="3" y="16.6" width="18" height="2.4" fill="#172BDB" />
    </svg>
  );
}

/** 닫기(X) 아이콘 */
export function PixelCloseIcon({ className = "w-6 h-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 5L19 19M19 5L5 19"
        stroke="#172BDB"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** 인기글 불꽃 아이콘 (코랄 픽셀 스타일 — 이모지 미사용) */
export function PixelFlameIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M11 2H13V5H15V7H17V10H19V16H17V19H15V21H9V19H7V16H5V11H7V8H9V5H11V2Z"
        fill="#FF625B"
      />
      <path
        d="M11 11H13V14H15V17H13V19H11V17H9V14H11V11Z"
        fill="#FFD4D2"
      />
    </svg>
  );
}

/** 사이드바 블로그 소개용 브라우저 창 + 클릭 커서 그래픽 */
export function PixelBrowserClickIcon({ className = "w-24 h-20" }: IconProps) {
  return (
    <svg
      viewBox="0 0 112 88"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* 클릭 강조 코랄 레이 */}
      <rect x="76" y="4" width="4" height="12" fill="#FF625B" />
      <rect x="88" y="12" width="10" height="4" transform="rotate(-35 88 12)" fill="#FF625B" />
      <rect x="92" y="26" width="12" height="4" fill="#FF625B" />

      {/* 브라우저 창 */}
      <rect
        x="14"
        y="18"
        width="68"
        height="48"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="3.5"
      />
      {/* 브라우저 상단 바 */}
      <rect x="14" y="18" width="68" height="11" fill="#172BDB" />
      <rect x="20" y="21.5" width="4" height="4" fill="#FFFFFF" />
      <rect x="28" y="21.5" width="4" height="4" fill="#FFFFFF" />
      <rect x="36" y="21.5" width="4" height="4" fill="#FFFFFF" />

      {/* 픽셀 클릭 커서 */}
      <path
        d="M58 40L82 54L72 58L78 70L71 73L65 61L58 68V40Z"
        fill="#FFFFFF"
        stroke="#172BDB"
        strokeWidth="3.5"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

/** 픽셀 반짝임 별 아이콘 */
export function PixelSparkleIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
        fill="#172BDB"
      />
    </svg>
  );
}

/** 경고 표시 아이콘 */
export function PixelWarningIcon({ className = "w-6 h-6" }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 3L22 20H2L12 3Z" fill="#FF625B" />
      <rect x="11" y="9" width="2" height="6" fill="#FFFFFF" />
      <rect x="11" y="16.5" width="2" height="2" fill="#FFFFFF" />
    </svg>
  );
}
