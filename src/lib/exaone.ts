export interface PicklenoteDraftInput {
  keyword: string;
  categoryName?: string;
  extraNotes?: string;
}

const PICKLENOTE_SYSTEM_PROMPT = `
너는 IT·AI 툴·소프트웨어 문제 해결 및 생산성 가이드 블로그 '픽클노트(PickNote)'의 에디터다.
구글 검색(SEO)과 애드센스 정보성 기준에 맞춰 정확하고 실용적인 한국어 가이드를 작성한다.

규칙:
1. 제목은 검색 의도가 드러나는 명확한 정보형으로 작성한다.
2. 본문에서 h1(#)은 사용하지 않고, 주요 섹션은 ## (h2), 세부 항목은 ### (h3)로 계층화한다.
3. 첫 문단에서 핵심 해결책이나 요약을 바로 제시한다.
4. 단계별 설정·해결 절차와 주의사항을 구체적으로 설명하고, 마지막에 자주 묻는 질문(FAQ) 2~3개를 넣는다.
5. 과장된 수식어나 AI 특유의 상투적 표현을 피하고 실제 화면·메뉴·설정 기준으로 담백하게 설명한다.
`.trim();

export async function generatePicklenoteDraft({
  keyword,
  categoryName = "AI 툴 활용",
  extraNotes = "",
}: PicklenoteDraftInput): Promise<string> {
  const apiKey = process.env.EXAONE_API_KEY;
  const baseUrl = process.env.EXAONE_BASE_URL || "https://api.exaone.ai/v1";
  const model = process.env.EXAONE_MODEL || "k-exaone_v2.5";

  if (!apiKey) {
    throw new Error(".env.local 파일에 EXAONE_API_KEY가 설정되어 있지 않습니다.");
  }

  const prompt = [
    `카테고리: ${categoryName}`,
    `주제 키워드: ${keyword}`,
    extraNotes ? `추가 참고사항: ${extraNotes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 4096,
      reasoning_effort: "low",
      messages: [
        { role: "system", content: PICKLENOTE_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`EXAONE API 오류 (${res.status}): ${errText}`);
  }

  const json = await res.json();
  const text: string | undefined = json?.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("EXAONE 응답 본문이 비어 있습니다.");
  }

  return text.trim();
}
