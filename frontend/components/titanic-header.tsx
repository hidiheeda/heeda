import { Ship } from "lucide-react";

// 타이타닉 페이지들이 함께 쓰는 제목 영역입니다.
export function TitanicHeader() {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
      <div className="flex items-center gap-2.5">
        <Ship className="size-6 shrink-0 stroke-[1.5] text-foreground/80" aria-hidden="true" />
        <div>
          <h1 id="titanic-title" className="text-lg font-bold break-keep sm:text-xl">
            타이타닉 생존자 예측
          </h1>
          <p className="text-xs text-foreground/80 sm:text-sm">
            Titanic · Machine Learning Project
          </p>
        </div>
      </div>
      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs">
        실습 프로젝트 01
      </span>
    </header>
  );
}
