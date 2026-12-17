import Image from "next/image";
import { Cctv } from "lucide-react";
import seoulHero from "@/assets/seoul-hero.svg";
import seoulHeroDark from "@/assets/seoul-hero-dark.svg";
import { SeoulSources } from "@/components/seoul-sources";
import { SeoulCctv, SeoulCrime, SeoulPopulation } from "@/components/seoul-districts";
import { SeoulToc } from "@/components/seoul-toc";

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

export default function SeoulPage() {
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
        <SeoulToc />
        <section
          aria-labelledby="seoul-title"
          className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4"
        >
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

          <section id="seoul-sources" aria-labelledby="seoul-sources-title" className={PANEL_CLASS}>
            <SectionTitle id="seoul-sources" number="01" title="데이터 수집" />
            <SeoulSources />
          </section>

          <section id="seoul-cctv" aria-labelledby="seoul-cctv-title" className={PANEL_CLASS}>
            <SectionTitle id="seoul-cctv" number="02" title="자치구별 CCTV" />
            <SeoulCctv />
          </section>

          <section id="seoul-crime" aria-labelledby="seoul-crime-title" className={PANEL_CLASS}>
            <SectionTitle id="seoul-crime" number="03" title="자치구별 5대 범죄" />
            <SeoulCrime />
            <p className="mt-2 text-sm break-keep text-muted-foreground">
              범죄 통계는 사건이 일어난 곳이 아니라 담당 경찰관서의 주소로 구를 나눕니다. 그래서
              종로구처럼 검거 건수가 발생 건수보다 많은 구도 있습니다.
            </p>
          </section>

          <section id="seoul-population" aria-labelledby="seoul-population-title" className={PANEL_CLASS}>
            <SectionTitle id="seoul-population" number="04" title="자치구별 인구" />
            <SeoulPopulation />
          </section>
        </section>
      </div>
    </main>
  );
}
