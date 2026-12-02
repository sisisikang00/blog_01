import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-lg py-20 text-center">
      <p className="text-sm font-semibold tracking-wider text-emerald-700">
        404 NOT FOUND
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-stone-900">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-stone-600">
        요청하신 글이 삭제되었거나 주소가 변경되었을 수 있습니다. 홈에서 최신
        IT·AI 툴·소프트웨어 가이드를 확인해 보세요.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          홈으로 돌아가기
        </Link>
      </div>
    </section>
  );
}
