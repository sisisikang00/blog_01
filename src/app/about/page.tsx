import type { Metadata } from "next";

export const metadata: Metadata = { title: "소개" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 py-8 text-[#11152F]">
      <h1 className="text-3xl font-bold">픽클노트 소개</h1>
      <p className="leading-7">
        픽클노트(PickleNote)는 IT·AI 도구 활용법, PC 문제 해결, 소프트웨어
        생산성 팁을 정리하는 정보 블로그입니다.
      </p>
      <p className="leading-7">
        필요한 내용을 빠르게 찾고 직접 따라 할 수 있도록 구체적인 설정과 해결
        순서를 중심으로 글을 작성합니다.
      </p>
      <p className="text-sm text-[#4B5274]">운영: SISIDETAIL</p>
    </article>
  );
}
