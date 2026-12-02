export interface CategoryItem {
  slug: string;
  name: string;
  description: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    slug: "ai-tools",
    name: "AI 툴 활용",
    description: "생성형 AI 서비스 설정, 프롬프트 실무 팁, 무료·유료 기능 비교 가이드",
  },
  {
    slug: "pc-troubleshoot",
    name: "PC·오류해결",
    description: "윈도우·맥 설정, 크롬 브라우저 문제 해결, 시스템 속도 최적화 방법",
  },
  {
    slug: "software-tips",
    name: "소프트웨어·생산성",
    description: "문서 변환, 엑셀·노션 실무 단축키 및 업무 효율을 높이는 프로그램 정리",
  },
];

export function getCategoryLabel(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name || slug;
}
