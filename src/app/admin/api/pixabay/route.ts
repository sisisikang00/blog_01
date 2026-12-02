import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { searchPixabayImages } from "@/lib/pixabay";

export async function GET(req: Request) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json(
      { error: "관리자 로그인이 필요합니다." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim() || "";

  if (!query) {
    return NextResponse.json(
      { error: "검색어를 입력해 주세요." },
      { status: 400 }
    );
  }

  try {
    const images = await searchPixabayImages(query, 6);
    return NextResponse.json({ images });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Pixabay 이미지 검색 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
