import { NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import { generatePicklenoteDraft } from "@/lib/exaone";

export async function POST(req: Request) {
  if (!(await verifyAdminRequest(req))) {
    return NextResponse.json(
      { error: "관리자 로그인이 필요합니다." },
      { status: 401 }
    );
  }

  try {
    const { keyword, categoryName, extraNotes } = await req.json();
    if (!keyword) {
      return NextResponse.json({ error: "키워드를 입력해 주세요." }, { status: 400 });
    }
    const content = await generatePicklenoteDraft({ keyword, categoryName, extraNotes });
    return NextResponse.json({ content });
  } catch (err) {
    const message = err instanceof Error ? err.message : "초안 생성 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
