import { Funnel } from "lucide-react";
import { FileUpload } from "@/components/file-upload";

// 피처작업에 쓸 데이터 파일을 올리는 페이지입니다.
export default function FeaturesPage() {
  return (
    <main aria-label="피처작업 페이지" className="flex-1 bg-background text-foreground">
      <section
        aria-labelledby="features-title"
        className="rounded-2xl border border-border bg-card p-4"
      >
        <header className="flex items-center gap-2.5 border-b border-border pb-4">
          <Funnel className="size-6 shrink-0 stroke-[1.5] text-foreground/80" aria-hidden="true" />
          <h1 id="features-title" className="text-lg font-bold sm:text-xl">
            피처작업
          </h1>
        </header>
        <div className="pt-4">
          <FileUpload />
        </div>
      </section>
    </main>
  );
}
