import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-lg border border-[#DCE1F0] bg-white px-8 py-16 text-center">
      <p className="inline-block bg-[#FF625B] px-3 py-1 text-xs font-extrabold tracking-widest text-white">
        404 NOT FOUND
      </p>
      <h1 className="mt-4 text-3xl font-black tracking-tight text-[#11152F]">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#4B5274]">
        요청하신 글이 삭제되었거나 주소가 변경되었을 수 있습니다. 홈에서 최신
        IT·AI 툴·소프트웨어 가이드를 확인해 보세요.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-block bg-[#172BDB] px-6 py-3 text-sm font-bold text-white hover:bg-[#0F1FA8] transition-colors"
        >
          &larr; 픽클노트 홈으로
        </Link>
      </div>
    </section>
  );
}
