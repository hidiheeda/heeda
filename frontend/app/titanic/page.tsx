import Image from "next/image";
import titanicHero from "@/assets/titanic-hero.png";
import { TitanicFeatureTable } from "@/components/titanic-feature-table";
import { TitanicHeader } from "@/components/titanic-header";
import { TitanicPredictor } from "@/components/titanic-predictor";
import { TitanicStats } from "@/components/titanic-stats";

// 목차 항목입니다. id는 아래 각 섹션의 id와 같아야 합니다.
const TOC = [
  {
    group: "데이터 준비",
    items: [
      { id: "titanic-explore", title: "데이터 탐색" },
      { id: "titanic-features", title: "데이터 진단 및 전처리" },
    ],
  },
  {
    group: "모델 학습과 예측",
    items: [
      { id: "titanic-models", title: "모델 학습" },
      { id: "titanic-predict", title: "생존 예측" },
    ],
  },
];

// 아래 값은 더미입니다. 백엔드 연동 시 API 응답으로 교체합니다.
const MODELS = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

const PANEL_CLASS = "scroll-mt-4 rounded-xl border border-border p-4";

function SectionTitle({ id, number, title }: { id: string; number: string; title: string }) {
  return (
    <h2 id={`${id}-title`} className="font-semibold">
      <span className="mr-2 text-foreground/60">{number}</span>
      {title}
    </h2>
  );
}

export default function TitanicPage() {
  return (
    <main
      aria-label="타이타닉 페이지"
      className="flex-1 bg-background text-foreground"
    >
      <div className="flex flex-col gap-4">
        {/* F.G.O. Stuart, 1912, 퍼블릭 도메인 사진에서 배만 오려 240x105 픽셀로 편집(배경 투명, 포인트 그린으로 색 변경): commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg */}
        <Image
          src={titanicHero}
          alt="픽셀 아트로 편집한 타이타닉호 사진"
          unoptimized
          priority
          className="h-auto w-full [image-rendering:pixelated]"
        />
        <section
          aria-labelledby="titanic-title"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4"
        >
          <TitanicHeader />

          <details className="rounded-xl border border-border p-3 text-sm" open>
            <summary className="cursor-pointer font-semibold">목차 보기</summary>
            <nav aria-label="목차" className="mt-3 grid gap-3 sm:grid-cols-2">
              {TOC.map(({ group, items }, groupIndex) => (
                <div key={group}>
                  <p className="text-xs text-foreground/70">{group}</p>
                  <ol className="mt-1 flex flex-col gap-1">
                    {items.map((item, itemIndex) => (
                      <li key={item.id}>
                        <a href={`#${item.id}`} className="hover:text-primary hover:underline">
                          {String(groupIndex * 2 + itemIndex + 1).padStart(2, "0")} {item.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </nav>
          </details>

          <section id="titanic-explore" aria-labelledby="titanic-explore-title" className={PANEL_CLASS}>
            <SectionTitle id="titanic-explore" number="01" title="데이터 탐색" />
            <div className="mt-3">
              <TitanicStats />
            </div>
          </section>

          {/* 표가 넓어서 테두리·안쪽 여백 없이 섹션 폭을 그대로 씁니다(가로 스크롤 방지). */}
          <section id="titanic-features" aria-labelledby="titanic-features-title" className="scroll-mt-4">
            <SectionTitle id="titanic-features" number="02" title="데이터 진단 및 전처리" />
            <TitanicFeatureTable />
          </section>

          <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
            <section id="titanic-models" aria-labelledby="titanic-models-title" className={PANEL_CLASS}>
              <SectionTitle id="titanic-models" number="03" title="모델 학습" />
              <p className="mt-1 text-sm text-foreground/80">알고리즘 성능 비교 · 정확도 · 예시 데이터</p>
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

            <section id="titanic-predict" aria-labelledby="titanic-predict-title" className={PANEL_CLASS}>
              <SectionTitle id="titanic-predict" number="04" title="생존 예측" />
              <p className="mt-1 text-sm text-foreground/80">
                나의 생존 가능성 예측 · 내가 타이타닉에 탑승했다면?
              </p>
              <TitanicPredictor />
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
