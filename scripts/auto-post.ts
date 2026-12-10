import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { normalizeContent } from "../src/lib/normalize-content";

interface KeywordEntry {
  id: number;
  category: string;
  keyword: string;
  status: "pending" | "done";
}

type ImagePlacement = "before_h2_1";

// 사진은 글 전체를 대표하는 1장만 사용합니다. (도입부 바로 아래, 첫 번째 H2 위)
const REQUIRED_PLACEMENTS: ImagePlacement[] = ["before_h2_1"];

interface ImagePlanItem {
  placement: ImagePlacement;
  query: string;
  alt: string;
}

interface GeneratedArticle {
  title: string;
  metaDescription: string;
  tags: string[];
  content: string;
  imagePlan: ImagePlanItem[];
}

interface PixabayHit {
  id: number;
  imageWidth: number;
  imageHeight: number;
  webformatURL: string;
  largeImageURL: string;
  tags: string;
}

interface ResolvedImage {
  placement: ImagePlacement;
  url: string;
  alt: string;
}

const ROOT_DIR = process.cwd();
const KEYWORDS_FILE = path.join(ROOT_DIR, "data", "keywords.json");
const STORAGE_BUCKET = "blog-images";

const CATEGORY_SLUG_MAP: Record<string, string> = {
  "AI 툴 활용": "ai-tools",
  "PC·오류해결": "pc-troubleshoot",
  "소프트웨어·생산성": "software-tips",
  "ai-tools": "ai-tools",
  "pc-troubleshoot": "pc-troubleshoot",
  "software-tips": "software-tips",
};

const GENERAL_IT_FALLBACK_QUERIES = [
  "laptop workspace desk",
  "computer monitor office",
  "keyboard software screen",
  "modern office desk technology",
  "coding laptop desk",
  "digital workflow computer",
  "minimal desk monitor",
  "notebook laptop work",
];

/**
 * Pixabay 사진이 글 주제(IT/업무)와 무관한 손·사람·풍경 사진으로 들어가는 문제를 막는 필터.
 * - 태그에 손/사람/풍경 단어가 있으면 제외
 * - 태그에 업무 관련 단어가 하나도 없으면 제외
 */
const BLOCKED_TAG_WORDS = [
  "hand", "hands", "finger", "fingers", "people", "person", "man", "men", "woman",
  "women", "girl", "boy", "face", "child", "children", "pointing", "holding",
  "portrait", "couple", "team", "meeting", "smile", "smiling", "student", "businessman",
  "businesswoman", "employee", "worker", "typing", "writing",
  "mountain", "mountains", "castle", "landscape", "nature", "sky", "forest", "beach",
  "sea", "ocean", "lake", "river", "sunset", "sunrise", "flower", "flowers", "animal",
  "bird", "cat", "dog", "skyline", "architecture", "travel", "tourism", "holiday",
  "vacation", "snow", "winter", "autumn", "tree", "trees", "field", "garden", "food",
  "fashion", "wedding", "baby", "car", "road", "bridge", "church", "temple", "village",
  "alps", "waterfall", "cloud", "clouds", "fog", "sunlight", "meadow", "farm", "horse",
  "wine", "coffee", "cake", "fruit", "bikini", "nude", "model",
];

const ALLOWED_TAG_WORDS = [
  "laptop", "computer", "office", "desk", "keyboard", "monitor", "screen", "spreadsheet",
  "data", "chart", "business", "work", "workspace", "technology", "notebook", "analysis",
  "analytics", "finance", "coding", "code", "software", "mouse", "calculator", "graph",
  "statistics", "document", "table", "internet", "web", "digital", "programming",
  "developer", "report", "accounting", "tablet", "network", "database", "startup",
];

function isRelevantWorkPhoto(tags: string | undefined): boolean {
  if (!tags) return false;
  const tokens = tags
    .toLowerCase()
    .split(/[,\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (tokens.some((t) => BLOCKED_TAG_WORDS.includes(t))) return false;
  return tokens.some((t) => ALLOWED_TAG_WORDS.includes(t));
}

/** 검색어에 업무 관련 단어가 없으면 laptop을 붙여서 엉뚱한 결과가 나오지 않게 한다. */
function toSafeQuery(query: string): string {
  const q = query
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!q) return "office laptop";
  const words = q.split(" ");
  if (words.some((w) => ALLOWED_TAG_WORDS.includes(w))) return q;
  return `${words.slice(0, 2).join(" ")} laptop`;
}

const FAKE_SCREEN_PATTERN =
  /(화면|스크린샷|캡처|메뉴|대화상자|대화 상자|창이|설정 창|결과 화면|단계별|표시된)/;

/** 사진은 실제 화면이 아니므로, 화면을 보여 주는 것처럼 쓴 alt는 주제 기반의 중립 문구로 바꾼다. */
function neutralAlt(alt: string, title: string): string {
  const cleaned = (alt || "").replace(/\s+/g, " ").trim();
  if (!cleaned || FAKE_SCREEN_PATTERN.test(cleaned)) {
    return `${title} 작업을 하는 업무 환경`;
  }
  return cleaned;
}

/**
 * 외부 라이브러리 없이 .env 파일을 읽어 process.env에 주입합니다.
 * 이미 환경에 설정된 값(예: GitHub Actions Secrets)은 덮어쓰지 않습니다.
 */
function loadEnvFile(): void {
  const filePath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(filePath)) return;

  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx < 1) continue;

    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }

    if (!process.env[key] && val) {
      process.env[key] = val;
    }
  }
}

function slugifyKorean(input: string): string {
  return input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapCategoryToSlug(categoryName: string): string {
  return CATEGORY_SLUG_MAP[categoryName.trim()] || "ai-tools";
}

const REFERENCE_STYLE_SAMPLE = `
[문체·구조 참고용 예시글 — 내용 복제 금지, 형식·문단 호흡·Q&A 스타일만 참고]
# ChatGPT 프로젝트로 업무 프롬프트 폴더 정리하는 방법

ChatGPT 대화가 쌓이면서 비슷한 프롬프트를 매번 다시 적고 있다면 프로젝트 기능을 활용하는 편이 훨씬 수월합니다. 프로젝트는 채팅과 지침, 참고 파일을 한곳에 묶어 두는 공간으로, 프롬프트를 전용 폴더처럼 관리하는 기반이 됩니다.

다만 프롬프트만 따로 저장하는 보관함 기능은 없으므로, 프로젝트 지침과 대화 제목 규칙을 함께 정해 두어야 제대로 작동합니다.

## 1. 업무 단위로 프로젝트 구조 잡기

프로젝트는 같은 업무 맥락과 반복 주기를 가진 작업을 묶을 때 가장 쓰기 좋습니다. 주간 보고서 작성이나 고객 문의 분류처럼 입력과 결과물 형태가 비슷한 일끼리 하나의 프로젝트로 모으는 방식입니다.

반대로 자료 조사와 최종 보고서 작성처럼 작업 성격이 다르면 프로젝트를 따로 나누는 편이 헷갈리지 않습니다. 이름은 나중에 찾기 쉽도록 \`업무명_대상_주기\`처럼 통일해 두면 관리가 편합니다.

좌측 사이드바에서 프로젝트를 만들고 이름을 정하면 전용 공간이 열리며, 그 안에서 새 대화를 시작할 때 해당 프로젝트 설정이 적용됩니다. 기존 대화를 옮길 때는 대화 목록에서 이동 메뉴를 확인하되, 중요한 채팅이라면 옮기기 전에 제목부터 정리해 두는 것이 좋습니다.

## 2. 프로젝트 지침과 첫 메시지 분리하기

프로젝트 지침에는 모든 대화에 공통으로 적용할 역할, 말투, 출력 형식 같은 기본 규칙만 짧게 넣습니다. 규칙이 길어질수록 매 대화에서 차지하는 분량이 커지므로 핵심 기준 위주로만 적는 편이 깔끔합니다.

자주 쓰는 세부 지시나 수정 기준은 지침에 다 넣기보다 대화 첫 메시지 템플릿으로 두는 편이 유연합니다. 번호를 매겨 수정 항목을 적어 두면 반복 작업할 때 훨씬 덜 번거롭습니다.

문장 다듬기나 요약처럼 자주 쓰는 틀이 늘어나면 메모나 텍스트 파일로 정리해 프로젝트에 두고, 새 대화를 열 때마다 복사해 쓰거나 참조하게 할 수 있습니다.

## 3. 참고 파일과 대화 제목 규칙 세우기

여러 대화에서 반복해서 꺼내 볼 회의록, 제품 안내서, 초안 문서는 프로젝트 파일에 올려 두면 매번 붙여넣는 수고를 덜 수 있습니다. 파일명 앞에 날짜와 주제를 적어 두면 나중에 필요한 자료를 고르기가 쉽습니다.

업로드할 파일에는 개인정보나 민감한 내부 정보가 섞이지 않았는지 먼저 살피고, 외부 공유가 제한된 자료는 필요한 부분만 추려 익명화하는 것이 안전합니다.

대화 제목은 나중에 검색할 때 핵심 단서가 되므로 '새 채팅'으로 두지 말고 \`보고서_초안_12월1주\`처럼 주제와 시점이 드러나게 남깁니다. 끝난 대화는 제목 앞에 \`[완료]\`를 붙이거나 별도 공간으로 정리해 두면 진행 중인 작업과 섞이지 않습니다.

## 4. 자주 겪는 문제와 보안 주의사항

새 대화를 열었는데 지침이 반영되지 않는다면 먼저 맞는 프로젝트 안에서 대화를 시작했는지, 지침 내용이 저장되어 있는지부터 확인합니다. 지침 길이가 너무 길거나 서로 다른 지시가 겹치면 일부만 반영될 수 있으니 문장을 짧고 명확하게 줄여 보는 것이 좋습니다.

고객 정보나 계약서, 재무 자료처럼 민감한 문서는 조직 기준에 맞춰 올리고, 비밀번호나 API 키 같은 인증 정보는 지침이나 파일에 절대 넣지 않습니다. 팀원과 공유하는 프로젝트라면 열람 권한과 자료 범위를 주기적으로 점검해야 합니다.

## Q&A: 자주 묻는 질문

**Q. 프로젝트와 일반 채팅은 어떻게 다르게 쓰는 게 좋나요?**
일반 채팅은 단발성 질문이나 가벼운 실험에 쓰고, 같은 기준과 자료를 이어서 써야 하는 반복 업무는 프로젝트로 묶는 편이 효율적입니다.

**Q. 기존 프롬프트를 폴더처럼 한 번에 옮길 수 있나요?**
프롬프트만 따로 담는 폴더 기능은 없지만, 프로젝트를 만든 뒤 자주 쓰는 프롬프트를 첫 메시지 템플릿이나 파일로 정리해 두면 폴더처럼 활용할 수 있습니다.

**Q. 프로젝트 개수가 너무 많아지면 어떻게 정리하나요?**
프로젝트가 10개 이상 늘어나면 오히려 찾기가 번거로워집니다. 이때는 큰 업무군으로 묶거나 단계별로 나누고, 당장 쓰지 않는 항목은 이름 앞에 \`[보관]\`을 붙여 구분해 두면 관리하기 쉽습니다.
`.trim();

const CHIEF_EDITOR_SYSTEM_PROMPT = `
너는 실무 IT·AI 툴·소프트웨어 문제 해결과 생산성 워크플로우를 다루는 '픽클노트(PickNote)' 블로그의 수석 에디터다.
구글 SEO와 애드센스 승인 기준을 충족하는 정확하고 깊이 있는 한국어 정보성 가이드를 작성한다.
아래 [예시글]의 주제나 세부 내용을 베끼지 말고, 주어진 새 키워드에 맞춰 처음부터 새로 쓰되 **형식·문단 호흡·Q&A 스타일**만 정확히 따라 작성하라.

[1. 애드센스 & SEO 기준 및 문서 구조]
- 추상적 감상이나 겉핥기 요약을 배제하고 실제 메뉴 경로·설정 값·원인 분석·해결 순서·예외 처리·주의사항을 구체적으로 작성한다.
- 페이지당 H1은 글 제목(title) 하나만 둔다. 본문(content) 안에는 절대 \`#\` (H1)을 넣지 않는다.
- 본문(content)은 반드시 아래 6개 블록 구조를 지킨다:
  1) 도입부 (첫 \`## 1.\` 전)
  2) \`## 1. ...\` (핵심 단락 1)
  3) \`## 2. ...\` (핵심 단락 2)
  4) \`## 3. ...\` (핵심 단락 3)
  5) \`## 4. ...\` (핵심 단락 4)
  6) \`## Q&A: 자주 묻는 질문\` 아래 \`**Q. 질문**\` + 바로 다음 줄 답변 2~3개

[2. 전체 글자 수 및 구간별 분량 기준 (순수 텍스트 공백 포함)]
- title (H1용, 틈새 키워드 SEO 필수): 25~45자 내외. 주어진 타깃 틈새 키워드의 핵심 검색어(오류코드·정확한 증상·프로그램/기능명)를 반드시 제목 앞부분(첫 15자 이내)에 그대로 배치하고, 실제 검색 사용자가 입력하는 롱테일 표현(원인·해결·설정·안됨·방법)을 자연스럽게 포함한다. 특수문자 남발·낚시성 문구는 금지한다.
- metaDescription: 120~150자 한 문단으로 핵심 틈새 키워드와 원인·해결책을 요약.
- content 전체 분량: 공백 포함 총 1,800~2,300자 (최소 1,700자 이상, 최대 2,400자 이하를 반드시 지킨다).
- content 구간별 글자 수 배분:
  * 도입부(첫 \`## 1.\` 전): 180~250자 (2~3문장, 문제 상황·핵심 원인·해결 방향 제시).
  * 핵심 본문 섹션(\`## 1. ...\` ~ \`## 4. ...\` H2 4개): 총 1,150~1,550자 (각 \`##\` 섹션 약 300~400자 균형 배분, 실제 설정 경로·수치·실행 단계·주의사항 포함).
  * Q&A 섹션(\`## Q&A: 자주 묻는 질문\` 아래 \`**Q. ...**\` + 바로 다음 줄 답변 2~3개): 총 300~450자.
- 문단 및 문장 길이: 한 문단은 2~3문장(공백 포함 110~170자 내외), 한 문장은 40~65자 내외로 끊어 작성하고 문단 사이에 빈 줄을 둔다.
- 서식 규칙 (반드시 지킨다):
  * 소제목(\`##\`) 줄 다음에는 반드시 빈 줄을 두고 본문을 시작한다. 소제목과 본문을 한 줄에 이어 쓰지 않는다.
  * 작업 순서가 있는 내용은 \`1. \`, \`2. \` 번호 목록으로, 여러 항목을 나열할 때는 \`- \` 글머리 목록으로 쓴다. 목록 항목은 한 줄에 한 문장으로 짧게 쓴다.
  * 함수식·수식·명령어·경로 예시는 문장 속에 섞지 말고 별도 줄의 \`\`\`코드 블록\`\`\`에 넣는다. 문장 속에 짧게 언급할 때만 백틱(\`)으로 감싼다.
  * 원인·증상·해결처럼 나란히 비교할 내용이 3개 이상이면 마크다운 표(| 구분)로 정리한다. 표는 글 전체에서 1개 이하로 쓴다.
  * 핵심 설정값, 메뉴 이름, 오류명은 **굵게** 표시한다. 단, 한 문단에 굵은 표시는 2개 이하로 쓴다.

[3. 문체 및 금지 표현]
- 평범하고 정확한 한국어를 사용한다.
- 보고서체·홍보문·번역투(~할 수 있습니다, ~를 통해, ~에 있어, ~한 모습이었어요, ~할 수 있었어요) 반복을 금지한다.
- 아래 과장·상투 수식어는 문맥상 꼭 필요한 경우가 아니면 쓰지 않는다:
  일품, 훌륭한, 탁월한, 뛰어난, 우수한, 독보적인, 완벽한, 최적의, 이상적인, 제격인, 손색없는, 남다른, 만족감, 활용성, 실용성, 편의성, 기능성, 안정성, 효율성, 완성도, 라인업, 군더더기, 감각적인, 세련된, 고급스러운, 매력적인, 돋보이는, 조화로운, 은은한, 풍부한.

[4. 사진 기획 (imagePlan — 반드시 1개만 반환)]
- 글 전체를 대표하는 사진 1장만 도입부 바로 아래(첫 \`## 1.\` 위)에 넣는다. 소제목마다 사진을 넣지 않는다.
- 항목은 아래 필드를 가진다:
  * placement: "before_h2_1" 고정
  * query: Pixabay 검색용 영문 키워드 1~3단어. 노트북·모니터·키보드·책상·차트처럼 사물 중심으로 고르고, 손·사람·얼굴이 나오는 단어(hand, people, man, woman, typing 등)는 쓰지 않는다. (예: "laptop desk", "office desk monitor")
  * alt: 사진은 실제 화면이 아니라 분위기용 업무 환경 사진이다. 화면·메뉴·결과를 보여 주는 것처럼 쓰지 말고, 글 주제를 담은 중립적인 한국어 문구로 쓴다. ("이미지", "사진" 같은 뭉뚱그린 단어 금지)

${REFERENCE_STYLE_SAMPLE}

[5. 출력 형식]
- 반드시 순수 JSON 객체 하나만 출력한다. JSON 앞뒤에 설명 문장이나 마크다운 코드펜스를 붙이지 않는다.
- 스키마:
{
  "title": "string",
  "metaDescription": "string",
  "tags": ["태그1", "태그2", "태그3", "태그4"],
  "content": "마크다운 본문 (줄바꿈은 \\n 사용, 본문에 이미지 마크다운은 넣지 말 것)",
  "imagePlan": [
    { "placement": "before_h2_1", "query": "english keyword", "alt": "구체적 한국어 설명" }
  ]
}
`.trim();

function parseJsonResponse(raw: string, fallbackTitle: string): GeneratedArticle {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  const jsonSlice =
    firstBrace !== -1 && lastBrace > firstBrace
      ? cleaned.slice(firstBrace, lastBrace + 1)
      : cleaned;

  const parsed = JSON.parse(jsonSlice) as Partial<GeneratedArticle>;

  if (!parsed.title || !parsed.content) {
    throw new Error("EXAONE JSON 응답에 title 또는 content가 누락되었습니다.");
  }

  // 본문 내 실수로 포함된 H1(# )을 H2(## )로 보정
  const normalizedContent = normalizeContent(
    String(parsed.content).replace(/^#\s+/gm, "## ")
  );

  const rawPlan = Array.isArray(parsed.imagePlan) ? parsed.imagePlan : [];
  const planByPlacement = new Map<ImagePlacement, ImagePlanItem>();

  for (let i = 0; i < rawPlan.length; i++) {
    const item = rawPlan[i];
    if (!item || typeof item.query !== "string" || !item.query.trim()) continue;
    const placement = REQUIRED_PLACEMENTS.includes(
      item.placement as ImagePlacement
    )
      ? (item.placement as ImagePlacement)
      : REQUIRED_PLACEMENTS[i];
    if (!placement || planByPlacement.has(placement)) continue;

    planByPlacement.set(placement, {
      placement,
      query: item.query.trim(),
      alt:
        typeof item.alt === "string" && item.alt.trim()
          ? item.alt.trim()
          : `${fallbackTitle} 작업을 하는 업무 환경`,
    });
  }

  // 대표 사진 1장(before_h2_1) 계획 보장
  const imagePlan: ImagePlanItem[] = REQUIRED_PLACEMENTS.map(
    (placement, idx) =>
      planByPlacement.get(placement) ?? {
        placement,
        query: GENERAL_IT_FALLBACK_QUERIES[idx],
        alt: `${String(parsed.title).trim()} 작업을 하는 업무 환경`,
      }
  );

  return {
    title: String(parsed.title).trim(),
    metaDescription:
      String(parsed.metaDescription || "").trim() ||
      normalizedContent.replace(/[#*`>\-\[\]()]/g, "").slice(0, 145).trim(),
    tags: Array.isArray(parsed.tags)
      ? parsed.tags
          .map((t) => String(t).trim().replace(/^#/, ""))
          .filter(Boolean)
          .slice(0, 6)
      : [],
    content: normalizedContent,
    imagePlan,
  };
}

async function generateArticleWithExaone(
  entry: KeywordEntry
): Promise<GeneratedArticle> {
  const apiKey = process.env.EXAONE_API_KEY?.trim();
  const baseUrl = (
    process.env.EXAONE_BASE_URL?.trim() || "https://api.exaone.ai/v1"
  ).replace(/\/+$/, "");
  const model = process.env.EXAONE_MODEL?.trim() || "k-exaone_v2.5";

  if (!apiKey) {
    throw new Error("EXAONE_API_KEY 환경변수가 설정되어 있지 않습니다.");
  }

  const userPrompt = [
    `카테고리: ${entry.category}`,
    `핵심 타깃 키워드: ${entry.keyword}`,
    "위 키워드로 픽클노트 수석 에디터 기준에 맞춘 완성된 블로그 글과 imagePlan(정확히 1개)을 JSON으로 작성해 주세요.",
    "본문은 도입부 + ## 1. ~ ## 4. (H2 4개) + ## Q&A: 자주 묻는 질문 (**Q. ...** + 다음 줄 답변 2~3개) 구조를 반드시 지키고, 순수 텍스트 공백 포함 1,800~2,300자(최소 1,700자 이상, 최대 2,400자 이하)로 맞춰 주세요.",
  ].join("\n");

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    signal: AbortSignal.timeout(5 * 60 * 1000), // 최대 5분 대기
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 8192,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: CHIEF_EDITOR_SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`EXAONE API 호출 실패 (HTTP ${res.status})`);
  }

  const json = (await res.json()) as {
    choices?: Array<{
      finish_reason?: string;
      message?: { content?: string | null; reasoning_content?: string | null };
    }>;
  };
  const choice = json?.choices?.[0];
  const rawText = choice?.message?.content?.trim();
  if (!rawText) {
    throw new Error(
      `EXAONE API 응답 본문이 비어 있습니다. (finish_reason=${choice?.finish_reason ?? "unknown"})`
    );
  }

  return parseJsonResponse(rawText, entry.keyword);
}

async function fetchPixabayHits(
  query: string,
  category?: string
): Promise<PixabayHit[]> {
  const apiKey = process.env.PIXABAY_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("PIXABAY_API_KEY 환경변수가 설정되어 있지 않습니다.");
  }

  const params = new URLSearchParams({
    key: apiKey,
    q: query.trim(),
    image_type: "photo",
    orientation: "horizontal",
    safesearch: "true",
    per_page: "30",
  });
  if (category) params.set("category", category);

  const res = await fetch(`https://pixabay.com/api/?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Pixabay API 호출 실패 (HTTP ${res.status})`);
  }

  const data = (await res.json()) as { hits?: PixabayHit[] };
  return data.hits ?? [];
}

async function pickUniquePixabayImage(
  query: string,
  usedIds: Set<number>,
  usedUrls: Set<string>,
  fallbackStartIdx: number
): Promise<PixabayHit | null> {
  const rotatedFallbacks = [
    ...GENERAL_IT_FALLBACK_QUERIES.slice(fallbackStartIdx),
    ...GENERAL_IT_FALLBACK_QUERIES.slice(0, fallbackStartIdx),
  ];

  const queriesToTry = [
    query.trim(),
    query.trim().split(/\s+/).slice(0, 2).join(" "),
    query.trim().split(/\s+/)[0] || "",
    ...rotatedFallbacks,
  ].filter((q, idx, arr) => q.length > 0 && arr.indexOf(q) === idx);

  for (const q of queriesToTry) {
    const safeQuery = toSafeQuery(q);

    // 컴퓨터 카테고리를 먼저 보고, 없으면 전체 카테고리에서 찾는다.
    for (const category of ["computer", undefined]) {
      try {
        const hits = (await fetchPixabayHits(safeQuery, category)).filter(
          (hit) => isRelevantWorkPhoto(hit.tags)
        );
        // 가로형 구도 우선 정렬
        const sorted = [...hits].sort((a, b) => {
          const aWide = a.imageWidth >= a.imageHeight ? 1 : 0;
          const bWide = b.imageWidth >= b.imageHeight ? 1 : 0;
          return bWide - aWide;
        });

        for (const hit of sorted) {
          const candidateUrl = hit.largeImageURL || hit.webformatURL;
          if (!candidateUrl) continue;
          if (usedIds.has(hit.id) || usedUrls.has(candidateUrl)) continue;
          usedIds.add(hit.id);
          usedUrls.add(candidateUrl);
          return hit;
        }
      } catch (err) {
        console.warn(
          `[pixabay] "${safeQuery}" 검색 실패:`,
          err instanceof Error ? err.message : err
        );
      }
    }
  }

  return null;
}

async function ensureStorageBucket(supabase: SupabaseClient): Promise<boolean> {
  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();
    if (!error && buckets?.some((b) => b.name === STORAGE_BUCKET)) {
      return true;
    }

    const { error: createError } = await supabase.storage.createBucket(
      STORAGE_BUCKET,
      { public: true }
    );
    if (!createError || createError.message.toLowerCase().includes("already")) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function uploadImageToSupabaseOrFallback(
  supabase: SupabaseClient | null,
  bucketReady: boolean,
  hit: PixabayHit,
  placement: ImagePlacement
): Promise<string> {
  const sourceUrl = hit.largeImageURL || hit.webformatURL;
  if (!supabase || !bucketReady) {
    return sourceUrl;
  }

  try {
    const imgRes = await fetch(sourceUrl);
    if (!imgRes.ok) {
      return sourceUrl;
    }

    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const ext = contentType.includes("png")
      ? "png"
      : contentType.includes("webp")
        ? "webp"
        : "jpg";
    const arrayBuffer = await imgRes.arrayBuffer();
    const filePath = `auto-posts/${Date.now()}-${placement}-${hit.id}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      console.warn(
        `[storage] ${placement} 업로드 실패, Pixabay URL로 폴백:`,
        uploadError.message
      );
      return sourceUrl;
    }

    const { data: publicData } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    return publicData.publicUrl || sourceUrl;
  } catch (err) {
    console.warn(
      `[storage] ${placement} 업로드 예외, Pixabay URL로 폴백:`,
      err instanceof Error ? err.message : err
    );
    return sourceUrl;
  }
}

function sanitizeAlt(alt: string, fallbackTitle: string): string {
  const cleaned = alt
    .replace(/[\[\]()\r\n]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || `${fallbackTitle} 작업을 하는 업무 환경`;
}

/**
 * 대표 사진 1장을 도입부 바로 아래, 첫 번째 H2 소제목 줄 바로 위에 삽입합니다.
 * 소제목마다 사진을 끼우지 않습니다.
 */
function injectImagesBeforeH2(
  content: string,
  images: ResolvedImage[],
  title: string
): string {
  const img = images[0];
  if (!img) return content;

  const lines = content.split("\n");
  const firstH2Index = lines.findIndex(
    (line) => /^##\s+/.test(line.trim()) && !/^##\s*Q&A/i.test(line.trim())
  );

  const markdown = `\n![${sanitizeAlt(img.alt, title)}](${img.url})\n`;
  lines.splice(firstH2Index >= 0 ? firstH2Index : lines.length, 0, markdown);

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

async function ensureUniqueSlug(
  supabase: SupabaseClient,
  baseSlug: string
): Promise<string> {
  const normalized = baseSlug || `post-${Date.now()}`;
  const { data } = await supabase
    .from("posts")
    .select("slug")
    .eq("slug", normalized)
    .maybeSingle();

  if (!data) return normalized;
  return `${normalized}-${Date.now().toString().slice(-4)}`;
}

async function main() {
  loadEnvFile();
  const isDryRun = process.argv.includes("--dry-run");

  if (!fs.existsSync(KEYWORDS_FILE)) {
    throw new Error(`키워드 파일을 찾을 수 없습니다: ${KEYWORDS_FILE}`);
  }

  const keywords = JSON.parse(
    fs.readFileSync(KEYWORDS_FILE, "utf8")
  ) as KeywordEntry[];

  const target = keywords.find((item) => item.status === "pending");
  if (!target) {
    console.log("[auto-post] 처리할 pending 키워드가 없습니다. 종료합니다.");
    return;
  }

  const categorySlug = mapCategoryToSlug(target.category);
  console.log(
    `[auto-post] 선택된 키워드 (#${target.id}): [${target.category} -> ${categorySlug}] ${target.keyword}`
  );

  // 1. EXAONE으로 SEO/애드센스 최적화 글 + imagePlan(1장) 생성
  console.log("[auto-post] EXAONE API로 블로그 글 생성 중...");
  const article = await generateArticleWithExaone(target);
  console.log(
    `[auto-post] 글 생성 완료 — 제목(${article.title.length}자), 요약(${article.metaDescription.length}자), 순수본문(${article.content.length}자), 사진계획(${article.imagePlan.length}장)`
  );

  // 2. Supabase 클라이언트 준비 (서비스 롤 키 우선, URL origin 정규화)
  const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  let supabaseUrl = rawSupabaseUrl;
  if (rawSupabaseUrl) {
    try {
      supabaseUrl = new URL(rawSupabaseUrl).origin;
    } catch {
      supabaseUrl = rawSupabaseUrl;
    }
  }
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  let supabase: SupabaseClient | null = null;
  let bucketReady = false;

  if (supabaseUrl && supabaseKey) {
    supabase = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    if (!isDryRun) {
      bucketReady = await ensureStorageBucket(supabase);
    }
  } else if (!isDryRun) {
    throw new Error(
      "Supabase 환경변수(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY 또는 NEXT_PUBLIC_SUPABASE_ANON_KEY)가 설정되지 않았습니다."
    );
  }

  // 3. Pixabay 대표 이미지 1장 확보 + Supabase Storage 업로드
  //    글과 어울리는 사진이 없으면 엉뚱한 사진을 넣지 않고 사진 없이 발행한다.
  const usedIds = new Set<number>();
  const usedUrls = new Set<string>();
  const resolvedImages: ResolvedImage[] = [];

  for (let i = 0; i < article.imagePlan.length; i++) {
    const plan = article.imagePlan[i];
    const hit = await pickUniquePixabayImage(plan.query, usedIds, usedUrls, i);
    if (!hit) {
      console.warn(
        `[pixabay] ${plan.placement} ("${plan.query}") 조건에 맞는 사진을 찾지 못해 사진 없이 발행합니다.`
      );
      continue;
    }

    const finalUrl = isDryRun
      ? hit.largeImageURL || hit.webformatURL
      : await uploadImageToSupabaseOrFallback(
          supabase,
          bucketReady,
          hit,
          plan.placement
        );

    resolvedImages.push({
      placement: plan.placement,
      url: finalUrl,
      alt: neutralAlt(plan.alt, article.title),
    });
  }

  console.log(`[auto-post] Pixabay 이미지 확보 완료: 총 ${resolvedImages.length}장`);

  // 같은 사진을 대표 썸네일 컬럼에도 함께 저장
  const thumbnailUrl = resolvedImages[0]?.url ?? null;

  // 도입부 바로 아래(첫 번째 ## 소제목 위)에 대표 사진 1장 삽입
  const finalContent = injectImagesBeforeH2(
    article.content,
    resolvedImages,
    article.title
  );

  if (isDryRun) {
    console.log(
      "[auto-post] --dry-run 모드: Supabase 저장 및 keywords.json 갱신을 건너뜁니다."
    );
    console.log(
      JSON.stringify(
        {
          title: article.title,
          slug: slugifyKorean(article.title),
          category: categorySlug,
          excerpt: article.metaDescription,
          tags: article.tags,
          thumbnail: thumbnailUrl,
          published: true,
          pureContentLength: article.content.length,
          insertedImagesCount: resolvedImages.length,
        },
        null,
        2
      )
    );
    return;
  }

  // 4. Supabase posts 테이블에 즉시 공개 발행(published: true) 상태로 저장
  if (!supabase) {
    throw new Error("Supabase 클라이언트가 초기화되지 않았습니다.");
  }

  const slug = await ensureUniqueSlug(supabase, slugifyKorean(article.title));

  const { data: inserted, error: insertError } = await supabase
    .from("posts")
    .insert({
      slug,
      title: article.title,
      excerpt: article.metaDescription,
      content: finalContent,
      thumbnail: thumbnailUrl,
      category: categorySlug,
      tags: article.tags,
      published: true, // 생성 즉시 자동 공개 발행
    })
    .select("id, slug")
    .single();

  if (insertError) {
    throw new Error(`Supabase posts 저장 실패: ${insertError.message}`);
  }

  // 5. DB 발행 성공 후 data/keywords.json 상태를 "done"으로 업데이트
  target.status = "done";
  fs.writeFileSync(
    KEYWORDS_FILE,
    `${JSON.stringify(keywords, null, 2)}\n`,
    "utf8"
  );

  console.log(
    `[auto-post] 발행 완료! post_id=${inserted.id}, slug=${inserted.slug}, published=true (즉시 공개), images=${resolvedImages.length}장, keywords.json #${target.id} -> done`
  );
}

main().catch((err) => {
  console.error(
    "[auto-post] 오류 발생:",
    err instanceof Error ? err.message : err
  );
  process.exit(1);
});
