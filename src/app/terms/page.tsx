import type { Metadata } from "next";

export const metadata: Metadata = { title: "이용약관" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-7 py-8 leading-7 text-[#11152F]">
      <h1 className="text-3xl font-bold">이용약관</h1>
      <p>픽클노트는 SISIDETAIL이 운영하는 정보 제공 웹사이트입니다.</p>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">콘텐츠 이용</h2>
        <p>
          게시글은 일반적인 정보 제공을 목적으로 합니다. 프로그램 버전이나 사용
          환경에 따라 안내된 화면과 결과가 다를 수 있으므로, 중요한 변경 전에는
          해당 서비스의 공식 안내도 확인해 주세요.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">저작권</h2>
        <p>
          별도 표시가 없는 픽클노트의 글과 디자인에 대한 권리는 SISIDETAIL에
          있습니다. 외부 이미지와 인용 자료의 권리는 각 권리자에게 있습니다.
        </p>
      </section>
    </article>
  );
}
