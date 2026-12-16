import Image from "next/image";
import titanicHero from "@/assets/titanic-hero.png";
import { TitanicFeatureTable } from "@/components/titanic-feature-table";
import { TitanicHeader } from "@/components/titanic-header";
import { TitanicModels } from "@/components/titanic-models";
import { TitanicPredictor } from "@/components/titanic-predictor";
import { TitanicStats } from "@/components/titanic-stats";
import { TitanicToc } from "@/components/titanic-toc";

// scroll-mt는 고정된 상단 바(102px)에 제목이 가려지지 않게 띄우는 간격입니다.
const PANEL_CLASS = "scroll-mt-28 rounded-xl border border-border p-4";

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
        <TitanicToc />
        <section
          aria-labelledby="titanic-title"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4"
        >
          <TitanicHeader />

          <section id="titanic-explore" aria-labelledby="titanic-explore-title" className={PANEL_CLASS}>
            <SectionTitle id="titanic-explore" number="01" title="데이터 탐색" />
            <div className="mt-3">
              <TitanicStats />
            </div>
          </section>

          {/* 표가 넓어서 테두리·안쪽 여백 없이 섹션 폭을 그대로 씁니다(가로 스크롤 방지). */}
          <section id="titanic-features" aria-labelledby="titanic-features-title" className="scroll-mt-28">
            <SectionTitle id="titanic-features" number="02" title="데이터 진단 및 전처리" />
            <TitanicFeatureTable resultNumber="03" />
          </section>

          <div className="grid grid-cols-1 gap-4">
            <section id="titanic-models" aria-labelledby="titanic-models-title" className={PANEL_CLASS}>
              <SectionTitle id="titanic-models" number="04" title="모델 학습" />
              <TitanicModels />
            </section>

            <section id="titanic-predict" aria-labelledby="titanic-predict-title" className={PANEL_CLASS}>
              <SectionTitle id="titanic-predict" number="05" title="생존 예측" />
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
