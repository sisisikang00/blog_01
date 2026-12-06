import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "개인정보처리방침" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-7 py-8 leading-7 text-[#11152F]">
      <h1 className="text-3xl font-bold">개인정보처리방침</h1>
      <p>
        SISIDETAIL은 픽클노트 방문자의 개인정보를 존중합니다. 이 페이지는
        현재 웹사이트에서 확인할 수 있는 데이터 처리 방식을 안내합니다.
      </p>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">방문 통계</h2>
        <p>
          방문 횟수 집계를 위해 브라우저의 세션 저장소에 집계 여부를 기록하고,
          서버에는 한국 시간 기준 날짜별 방문 횟수를 저장합니다. 방문 집계 요청
          본문에는 이름이나 이메일을 전송하지 않습니다.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">외부 서비스</h2>
        <p>
          게시글과 이미지는 외부 저장소에서 제공될 수 있습니다. 방문 시 호스팅
          서비스와 이미지 제공 서버에 일반적인 웹 요청 정보가 전달될 수 있습니다.
        </p>
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">문의</h2>
        <p>
          개인정보 관련 문의는 <Link href="/contact" className="text-[#172BDB] underline">문의하기</Link>
          페이지를 확인해 주세요.
        </p>
      </section>
    </article>
  );
}
