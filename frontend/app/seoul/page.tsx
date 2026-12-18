import Image from "next/image";
import { Cctv } from "lucide-react";
import seoulHero from "@/assets/seoul-hero.svg";
import seoulHeroDark from "@/assets/seoul-hero-dark.svg";
import { SeoulSources } from "@/components/seoul-sources";
import { SeoulCctv, SeoulCrime, SeoulPopulation } from "@/components/seoul-districts";
import { SeoulSteps } from "@/components/seoul-toc";
import {
  SeoulAlgorithms,
  SeoulArchitecture,
  SeoulCompare,
  SeoulExploreGuide,
  SeoulGeocoding,
  SeoulMap,
  SeoulPatterns,
  SeoulPreprocessing,
} from "@/components/seoul-lessons";

// scroll-mt는 고정된 상단 바(102px)에 제목이 가려지지 않게 띄우는 간격입니다.
const PANEL_CLASS = "scroll-mt-28 rounded-xl border border-border p-4";

// 03~09 설명 영역입니다. id는 목차(seoul-toc)의 id와 같아야 합니다.
const LESSON_SECTIONS = [
  { id: "seoul-geocoding", number: "03", title: "Geocoding API 실습 (선택)", Content: SeoulGeocoding },
  { id: "seoul-preprocessing", number: "04", title: "데이터 진단 및 전처리", Content: SeoulPreprocessing },
  { id: "seoul-compare", number: "05", title: "자치구별 지표 비교", Content: SeoulCompare },
  { id: "seoul-architecture", number: "06", title: "프로젝트 아키텍처", Content: SeoulArchitecture },
  { id: "seoul-patterns", number: "07", title: "추천 디자인 패턴", Content: SeoulPatterns },
  { id: "seoul-algorithms", number: "08", title: "Strategy 패턴에 추가할 최적화 알고리즘", Content: SeoulAlgorithms },
  { id: "seoul-map", number: "09", title: "Folium 지도 시각화", Content: SeoulMap },
];

function SectionTitle({ id, number, title }: { id: string; number: string; title: string }) {
  return (
    <h2 id={`${id}-title`} className="font-semibold">
      <span className="mr-2 text-foreground/60">{number}</span>
      {title}
    </h2>
  );
}

export default function SeoulPage() {
  const header = (
    <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
      <div className="flex items-center gap-2.5">
        <Cctv className="size-6 shrink-0 stroke-[1.5] text-foreground/80" aria-hidden="true" />
        <div>
          <h1 id="seoul-title" className="text-lg font-bold break-keep sm:text-xl">
            서울시 CCTV 분석
          </h1>
          <p className="text-xs text-foreground/80 sm:text-sm">
            Seoul · Public Data Analysis
          </p>
        </div>
      </div>
      <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs">
        실습 프로젝트 02
      </span>
    </header>
  );

  const sections = [
    {
      id: "seoul-sources",
      content: (
        <section id="seoul-sources" aria-labelledby="seoul-sources-title" className={PANEL_CLASS}>
          <SectionTitle id="seoul-sources" number="01" title="데이터 수집" />
          <SeoulSources />
        </section>
      ),
    },
    {
      id: "seoul-explore",
      content: (
        <section id="seoul-explore" aria-labelledby="seoul-explore-title" className={PANEL_CLASS}>
          <SectionTitle id="seoul-explore" number="02" title="데이터 탐색" />
          <SeoulExploreGuide />
          <div className="mt-6 flex flex-col gap-6">
            <section aria-labelledby="seoul-cctv-title">
              <h3 id="seoul-cctv-title" className="text-sm font-semibold">자치구별 CCTV</h3>
              <SeoulCctv />
            </section>
            <section aria-labelledby="seoul-crime-title">
              <h3 id="seoul-crime-title" className="text-sm font-semibold">자치구별 5대 범죄</h3>
              <SeoulCrime />
              <p className="mt-2 text-sm break-keep text-muted-foreground">
                범죄 통계는 사건이 일어난 곳이 아니라 담당 경찰관서의 주소로 구를 나눕니다. 그래서
                종로구처럼 검거 건수가 발생 건수보다 많은 구도 있습니다.
              </p>
            </section>
            <section aria-labelledby="seoul-population-title">
              <h3 id="seoul-population-title" className="text-sm font-semibold">자치구별 인구</h3>
              <SeoulPopulation />
            </section>
          </div>
        </section>
      ),
    },
    ...LESSON_SECTIONS.map(({ id, number, title, Content }) => ({
      id,
      content: (
        <section id={id} aria-labelledby={`${id}-title`} className={PANEL_CLASS}>
          <SectionTitle id={id} number={number} title={title} />
          <Content />
        </section>
      ),
    })),
  ];

  return (
    <main aria-label="서울시 CCTV 페이지" className="flex-1 bg-background text-foreground">
      <div className="flex flex-col gap-4">
        {/* 라이트/다크 모드에 맞는 그림만 보입니다. */}
        <Image
          src={seoulHero}
          alt="남산서울타워 앞에서 CCTV와 서울 지도를 살피는 뱁새 희다"
          unoptimized
          priority
          className="h-auto w-full dark:hidden"
        />
        <Image
          src={seoulHeroDark}
          alt="남산서울타워 앞에서 CCTV와 서울 지도를 살피는 뱁새 희다"
          unoptimized
          className="hidden h-auto w-full dark:block"
        />
        <SeoulSteps header={header} sections={sections} />
      </div>
    </main>
  );
}
