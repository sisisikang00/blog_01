import type { Metadata } from "next";

export const metadata: Metadata = { title: "문의하기" };

export default function ContactPage() {
  // 문의 메일 주소는 코드에 적지 않고 환경변수(NEXT_PUBLIC_CONTACT_EMAIL)로 넣습니다.
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

  return (
    <article className="mx-auto max-w-3xl space-y-6 py-8 text-[#11152F]">
      <h1 className="text-3xl font-bold">문의하기</h1>
      <p className="leading-7">
        픽클노트의 콘텐츠, 오류 제보, 개인정보 관련 문의는 SISIDETAIL에
        보내주세요.
      </p>
      {email ? (
        <a className="inline-block font-semibold text-[#172BDB] underline" href={`mailto:${email}`}>
          {email}
        </a>
      ) : (
        <p className="text-[#666666]">문의 메일 주소를 준비하고 있습니다.</p>
      )}
    </article>
  );
}
