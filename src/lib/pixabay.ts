export interface PixabayImage {
  id: number;
  previewURL: string;
  webformatURL: string;
  largeImageURL: string;
  tags: string;
}

export async function searchPixabayImages(
  query: string,
  perPage: number = 6
): Promise<PixabayImage[]> {
  const apiKey = process.env.PIXABAY_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(".env 파일에 PIXABAY_API_KEY가 설정되어 있지 않습니다.");
  }

  const trimmed = query.trim();
  if (!trimmed) return [];

  const params = new URLSearchParams({
    key: apiKey,
    q: trimmed,
    image_type: "photo",
    orientation: "horizontal",
    safesearch: "true",
    per_page: String(perPage),
    lang: "ko",
  });

  const res = await fetch(`https://pixabay.com/api/?${params.toString()}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Pixabay API 요청 실패 (HTTP ${res.status})`);
  }

  const data = (await res.json()) as {
    hits?: Array<{
      id: number;
      previewURL: string;
      webformatURL: string;
      largeImageURL: string;
      tags: string;
    }>;
  };

  return (data.hits ?? []).map((hit) => ({
    id: hit.id,
    previewURL: hit.previewURL,
    webformatURL: hit.webformatURL,
    largeImageURL: hit.largeImageURL,
    tags: hit.tags,
  }));
}
