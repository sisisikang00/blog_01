import type { Metadata } from "next";

export const metadata: Metadata = { title: "문의하기" };

export default function ContactPage() {
  const email = "skygod15444@gmail.com";

  return (
    <article className="mx-auto max-w-3xl space-y-6 py-8 text-[#11152F]">
      <h1 className="text-3xl font-bold">문의하기</h1>
      <p className="leading-7">
        픽클노트의 콘텐츠, 오류 제보, 개인정보 관련 문의는 SISIDETAIL에
        보내주세요.
      </p>
      <a className="inline-block font-semibold text-[#172BDB] underline" href={`mailto:${email}`}>
        {email}
      </a>
    </article>
  );
}
