import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

interface KeywordEntry {
  id: number;
  category: string;
  keyword: string;
  status: "pending" | "done";
}

type ImagePlacement = "thumbnail" | "after_h2_1" | "after_h2_2";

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

const CATEGORY_FALLBACK_QUERY: Record<string, string> = {
  "ai-tools": "artificial intelligence laptop",
  "pc-troubleshoot": "computer monitor desk",
  "software-tips": "office workspace keyboard",
};

/**
 * 외부 라이브러리 없이 .env / .env.local 파일을 읽어 process.env에 주입합니다.
 * 이미 환경에 설정된 값(예: GitHub Actions Secrets)은 덮어쓰지 않습니다.
 */
function loadEnvFiles(): void {
  const candidates = [".env.local", ".env"];
  for (const filename of candidates) {
    const filePath = path.join(ROOT_DIR, filename);
    if (!fs.existsSync(filePath)) continue;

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

const CHIEF_EDITOR_SYSTEM_PROMPT = `
너는 실무 IT·AI 툴·소프트웨어 문제 해결과 생산성 워크플로우를 다루는 '픽클노트(PickNote)' 블로그의 수석 에디터다.
구글 SEO와 애드센스 승인 기준을 충족하는 정확하고 깊이 있는 한국어 정보성 가이드를 작성한다.

[1. 애드센스 & SEO 핵심 원칙]
- 추상적 감상이나 겉핥기 요약을 배제하고, 실제 메뉴 경로(예: 설정 > 시스템 > 표시), 구체적 설정 값·수치, 원인 분석, 단계별 해결 순서, 예외 처리, 주의사항을 명확히 적는다.
- 페이지당 H1은 글 제목(title) 하나만 사용한다. 본문(content)에서는 절대 \`#\` (H1)을 쓰지 말고, 큰 주제는 \`##\` (H2), 세부 단계와 FAQ 질문은 \`###\` (H3)로 계층을 엄격히 지킨다.

[2. 전체 글자 수 및 구간별 분량 기준 (공백 포함)]
- title (H1용): 25~45자 내외, 검색 키워드가 자연스럽게 들어간 구체적 정보형 제목 1개 (특수문자 남발·낚시성 문구 금지).
- metaDescription: 120~150자 한 문단으로 핵심 원인과 해결책을 요약.
- content 전체 분량: 공백 포함 총 1,800~2,300자 (최소 1,700자 이상, 최대 2,400자 이하를 반드시 지킨다).
- content 구간별 배분:
  * 도입부(첫 \`##\` 전): 180~250자 (2~3문장, 문제 상황·핵심 원인·해결 방향 제시).
  * 핵심 본문 섹션(\`##\` H2 3~4개 + 하위 \`###\` H3): 총 1,150~1,550자 (각 \`##\` 섹션 약 300~450자로 균형 배분, 실제 설정 경로·수치·실행 단계·주의사항 포함).
  * 자주 묻는 질문(FAQ) 섹션(마지막 \`##\` 아래 \`###\` 질문 2~3개): 총 300~450자.
- 문단 및 문장 길이: 한 문단은 2~3문장(공백 포함 110~170자 내외), 한 문장은 40~65자 내외로 끊어 작성하고 문단 사이에 빈 줄을 둔다.

[3. 문체 및 금지 표현]
- 평범하고 정확한 한국어를 사용한다.
- 보고서체·홍보문·번역투(~할 수 있습니다, ~를 통해, ~에 있어, ~한 모습이었어요, ~할 수 있었어요) 반복을 금지한다.
- 아래 과장·상투 수식어는 문맥상 꼭 필요한 경우가 아니면 쓰지 않는다:
  일품, 훌륭한, 탁월한, 뛰어난, 우수한, 독보적인, 완벽한, 최적의, 이상적인, 제격인, 손색없는, 남다른, 만족감, 활용성, 실용성, 편의성, 기능성, 안정성, 효율성, 완성도, 라인업, 군더더기, 감각적인, 세련된, 고급스러운, 매력적인, 돋보이는, 조화로운, 은은한, 풍부한.

[4. 사진 기획 (imagePlan)]
- 총 2~3장(대표 썸네일 1장 + 본문 중간 삽입 1~2장)을 기획한다.
- 각 항목은 아래 필드를 가진다:
  * placement: "thumbnail", "after_h2_1", "after_h2_2" 중 하나 (thumbnail은 필수 1개, 본문용은 1~2개)
  * query: Pixabay 검색용 영문 키워드 1~3단어 (예: "laptop dashboard", "windows settings screen", "spreadsheet analytics")
  * alt: 구글 SEO용 구체적 한국어 대체 텍스트 ("이미지", "사진" 같은 뭉뚱그린 단어 금지. 화면이나 작업 상황을 구체적으로 묘사)

[5. 출력 형식]
- 반드시 순수 JSON 객체 하나만 출력한다. JSON 앞뒤에 설명 문장이나 마크다운 코드펜스를 붙이지 않는다.
- 스키마:
{
  "title": "string",
  "metaDescription": "string",
  "tags": ["태그1", "태그2", "태그3", "태그4"],
  "content": "마크다운 본문 (줄바꿈은 \\n 사용)",
  "imagePlan": [
    { "placement": "thumbnail", "query": "english keywords", "alt": "구체적 한국어 설명" },
    { "placement": "after_h2_1", "query": "english keywords", "alt": "구체적 한국어 설명" },
    { "placement": "after_h2_2", "query": "english keywords", "alt": "구체적 한국어 설명" }
  ]
}
`.trim();

function parseJsonResponse(raw: string): GeneratedArticle {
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
  const normalizedContent = String(parsed.content)
    .replace(/^#\s+/gm, "## ")
    .trim();

  const rawPlan = Array.isArray(parsed.imagePlan) ? parsed.imagePlan : [];
  const validPlacements = new Set<ImagePlacement>([
    "thumbnail",
    "after_h2_1",
    "after_h2_2",
  ]);
  const imagePlan: ImagePlanItem[] = rawPlan
    .filter(
      (item): item is ImagePlanItem =>
        Boolean(item) &&
        validPlacements.has(item.placement as ImagePlacement) &&
        typeof item.query === "string" &&
        item.query.trim().length > 0 &&
        typeof item.alt === "string" &&
        item.alt.trim().length > 0
    )
    .slice(0, 3);

  return {
    title: String(parsed.title).trim(),
    metaDescription:
      String(parsed.metaDescription || "").trim() ||
      normalizedContent.replace(/[#*`>\-\[\]()]/g, "").slice(0, 145).trim(),
    tags: Array.isArray(parsed.tags)
      ? parsed.tags.map((t) => String(t).trim().replace(/^#/, "")).filter(Boolean).slice(0, 6)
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
    "위 키워드로 픽클노트 수석 에디터 기준에 맞춘 완성된 블로그 글과 imagePlan을 JSON으로 작성해 주세요.",
    "본문 분량은 공백 포함 1,800~2,300자 범위(최소 1,700자 이상, 최대 2,400자 이하)를 정확히 맞춰 주세요.",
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

  return parseJsonResponse(rawText);
}

async function fetchPixabayHits(query: string): Promise<PixabayHit[]> {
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
    per_page: "10",
  });

  const res = await fetch(`https://pixabay.com/api/?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Pixabay API 호출 실패 (HTTP ${res.status})`);
  }

  const data = (await res.json()) as { hits?: PixabayHit[] };
  return data.hits ?? [];
}

async function pickUniquePixabayImage(
  query: string,
  fallbackQuery: string,
  usedIds: Set<number>,
  usedUrls: Set<string>
): Promise<PixabayHit | null> {
  const queriesToTry = [
    query.trim(),
    query.trim().split(/\s+/).slice(0, 2).join(" "),
    query.trim().split(/\s+/)[0] || "",
    fallbackQuery,
  ].filter((q, idx, arr) => q.length > 0 && arr.indexOf(q) === idx);

  for (const q of queriesToTry) {
    try {
      const hits = await fetchPixabayHits(q);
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
        `[pixabay] "${q}" 검색 실패:`,
        err instanceof Error ? err.message : err
      );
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
  return cleaned || `${fallbackTitle} 관련 설정 화면`;
}

/**
 * 본문(content)의 첫 번째/두 번째 ## 섹션 뒤에 마크다운 이미지를 자연스럽게 삽입합니다.
 */
function injectInlineImages(
  content: string,
  inlineImages: ResolvedImage[],
  title: string
): string {
  if (inlineImages.length === 0) return content;

  const lines = content.split("\n");
  const h2LineIndices: number[] = [];

  for (let i = 0; i < lines.length; i++) {
    if (/^##\s+/.test(lines[i].trim())) {
      h2LineIndices.push(i);
    }
  }

  // 삽입 위치 계산 (뒤에서부터 삽입해야 인덱스가 밀리지 않음)
  const insertions: Array<{ lineIndex: number; markdown: string }> = [];

  for (const img of inlineImages) {
    const markdown = `\n![${sanitizeAlt(img.alt, title)}](${img.url})\n`;

    if (img.placement === "after_h2_1") {
      // 1번째 H2 섹션 끝 = 2번째 H2 직전
      const targetIdx =
        h2LineIndices.length >= 2 ? h2LineIndices[1] : lines.length;
      insertions.push({ lineIndex: targetIdx, markdown });
    } else if (img.placement === "after_h2_2") {
      // 2번째 H2 섹션 끝 = 3번째 H2 직전
      const targetIdx =
        h2LineIndices.length >= 3 ? h2LineIndices[2] : lines.length;
      insertions.push({ lineIndex: targetIdx, markdown });
    }
  }

  insertions.sort((a, b) => b.lineIndex - a.lineIndex);
  for (const ins of insertions) {
    lines.splice(ins.lineIndex, 0, ins.markdown);
  }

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
  loadEnvFiles();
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

  // 1. EXAONE으로 SEO/애드센스 최적화 글 + imagePlan 생성
  console.log("[auto-post] EXAONE API로 블로그 글 생성 중...");
  const article = await generateArticleWithExaone(target);
  console.log(
    `[auto-post] 글 생성 완료 — 제목(${article.title.length}자), 요약(${article.metaDescription.length}자), 본문(${article.content.length}자), 사진계획(${article.imagePlan.length}장)`
  );

  // 2. Supabase 클라이언트 준비 (서비스 롤 키 우선, 없으면 anon 키 폴백)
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

  // 3. Pixabay 이미지 검색 + 중복 제거 + Supabase Storage 업로드 (실패 시 Pixabay URL 폴백)
  const usedIds = new Set<number>();
  const usedUrls = new Set<string>();
  const fallbackQuery =
    CATEGORY_FALLBACK_QUERY[categorySlug] || "computer workspace";

  const imagePlan: ImagePlanItem[] =
    article.imagePlan.length > 0
      ? article.imagePlan
      : [
          {
            placement: "thumbnail",
            query: fallbackQuery,
            alt: `${article.title} 핵심 설정 안내 화면`,
          },
        ];

  const resolvedImages: ResolvedImage[] = [];

  for (const plan of imagePlan) {
    const hit = await pickUniquePixabayImage(
      plan.query,
      fallbackQuery,
      usedIds,
      usedUrls
    );
    if (!hit) {
      console.warn(`[pixabay] ${plan.placement} ("${plan.query}") 이미지 검색 결과 없음`);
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
      alt: plan.alt,
    });
  }

  const thumbnailImage = resolvedImages.find((i) => i.placement === "thumbnail");
  const inlineImages = resolvedImages.filter((i) => i.placement !== "thumbnail");
  const finalContent = injectInlineImages(
    article.content,
    inlineImages,
    article.title
  );

  if (isDryRun) {
    console.log("[auto-post] --dry-run 모드: Supabase 저장 및 keywords.json 갱신을 건너뜁니다.");
    console.log(
      JSON.stringify(
        {
          title: article.title,
          slug: slugifyKorean(article.title),
          category: categorySlug,
          excerpt: article.metaDescription,
          tags: article.tags,
          thumbnail: thumbnailImage?.url ?? null,
          published: false,
          contentLength: article.content.length,
          inlineImagesCount: inlineImages.length,
        },
        null,
        2
      )
    );
    return;
  }

  // 4. Supabase posts 테이블에 임시저장(published: false) 상태로 저장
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
      thumbnail: thumbnailImage?.url ?? null,
      category: categorySlug,
      tags: article.tags,
      published: false, // 검수 후 발행할 수 있도록 임시저장(draft) 상태로 저장
    })
    .select("id, slug")
    .single();

  if (insertError) {
    throw new Error(`Supabase posts 저장 실패: ${insertError.message}`);
  }

  // 5. 저장 성공 후 data/keywords.json 상태를 "done"으로 업데이트
  target.status = "done";
  fs.writeFileSync(
    KEYWORDS_FILE,
    `${JSON.stringify(keywords, null, 2)}\n`,
    "utf8"
  );

  console.log(
    `[auto-post] 완료! post_id=${inserted.id}, slug=${inserted.slug}, published=false (임시저장), keywords.json #${target.id} -> done`
  );
}

main().catch((err) => {
  console.error("[auto-post] 오류 발생:", err instanceof Error ? err.message : err);
  process.exit(1);
});
