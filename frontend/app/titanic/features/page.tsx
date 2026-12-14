import { TitanicFeatureTable } from "@/components/titanic-feature-table";
import { TitanicHeader } from "@/components/titanic-header";

// 모델 학습에 쓸 피처와 처리 방법을 고르는 피처 엔지니어링 페이지입니다.
export default function TitanicFeaturesPage() {
  return (
    <main
      aria-label="타이타닉 피처 엔지니어링 페이지"
      className="flex-1 bg-background text-foreground"
    >
      <section
        aria-labelledby="titanic-title"
        className="rounded-2xl border border-border bg-card p-4"
      >
        <TitanicHeader />
        <h2 className="mt-4 font-semibold">피처 엔지니어링</h2>
        <TitanicFeatureTable />
      </section>
    </main>
  );
}
