import Image from "next/image";
import { Ship } from "lucide-react";
import titanicHero from "@/assets/titanic-hero.png";
import { TitanicPredictor } from "@/components/titanic-predictor";
import { TitanicStats } from "@/components/titanic-stats";

const STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];

// 아래 값은 더미입니다. 백엔드 연동 시 API 응답으로 교체합니다.
const MODELS = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

const PANEL_CLASS = "rounded-xl border border-border p-4";

export default function TitanicPage() {
  return (
    <main
      aria-label="타이타닉 페이지"
      className="flex-1 bg-background text-foreground"
    >
      <div className="flex flex-col gap-4">
        {/* F.G.O. Stuart, 1912, 퍼블릭 도메인 사진에서 배만 오려 240x105 픽셀로 편집(배경 투명): commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg */}
        <Image
          src={titanicHero}
          alt="픽셀 아트로 편집한 타이타닉호 사진"
          unoptimized
          priority
          className="h-auto w-full [image-rendering:pixelated]"
        />
        <section
          aria-labelledby="titanic-title"
          className="rounded-2xl border border-border bg-card p-4"
        >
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

          <ol className="grid grid-cols-2 gap-2 py-4 text-sm sm:flex sm:justify-between">
            {STEPS.map((step, index) => (
              <li
                key={step}
                aria-current={index === 0 ? "step" : undefined}
                className={index === 0 ? "font-semibold" : "text-foreground/75"}
              >
                {index + 1}. {step}
              </li>
            ))}
          </ol>

          <TitanicStats />

          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_2fr]">
            <section aria-labelledby="titanic-models" className={PANEL_CLASS}>
              <h2 id="titanic-models" className="font-semibold">
                알고리즘 성능 비교
              </h2>
              <p className="mt-1 text-sm text-foreground/80">정확도 · 예시 데이터</p>
              <ul className="mt-3 flex flex-col gap-4 text-sm">
                {MODELS.map((model) => (
                  <li key={model.name}>
                    <div className="flex justify-between">
                      <span>{model.name}</span>
                      <span>{model.accuracy}%</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-muted" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${model.accuracy}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="titanic-predict" className={PANEL_CLASS}>
              <h2 id="titanic-predict" className="font-semibold">
                나의 생존 가능성 예측
              </h2>
              <p className="mt-1 text-sm text-foreground/80">
                내가 타이타닉에 탑승했다면?
              </p>
              <TitanicPredictor />
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
