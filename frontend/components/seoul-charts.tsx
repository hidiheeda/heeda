"use client";

import { useState } from "react";
import Image, { type StaticImageData } from "next/image";
import crimeClearance from "@/assets/seoul/crime-clearance.png";
import crimeCounts from "@/assets/seoul/crime-counts.png";
import crimeDensity from "@/assets/seoul/crime-density.png";
import crimeIntensity from "@/assets/seoul/crime-intensity.png";
import crimePairs from "@/assets/seoul/crime-pairs.png";
import crimeRates from "@/assets/seoul/crime-rates.png";

// 05 자치구별 지표 비교와 09 지도 탭에서 함께 쓰는 그래프 묶음입니다.

type Chart = { label: string; image: StaticImageData; alt: string; note: string };

export const SCATTER_CHARTS: Chart[] = [
  {
    label: "범죄 유형 간 관계",
    image: crimePairs,
    alt: "2021년 서울 25개 구 범죄 유형 간 관계",
    note: "강도·살인·폭력의 발생 지수를 비교합니다. 대각선은 구별 지수의 분포이고 나머지는 두 유형의 관계입니다. 강도와 폭력의 상관계수는 +0.78입니다.",
  },
  {
    label: "인구·CCTV와 발생",
    image: crimeCounts,
    alt: "2021년 서울 25개 구 인구·CCTV와 범죄 발생 지수",
    note: "살인과 강도의 발생 지수를 인구수, CCTV 대수와 비교합니다. 강도 발생 지수와의 상관계수는 인구수 +0.30, CCTV 대수 +0.66입니다.",
  },
  {
    label: "인구·CCTV와 검거율",
    image: crimeRates,
    alt: "2021년 서울 25개 구 인구·CCTV와 검거율",
    note: "살인·폭력 검거율(%)과 인구수, CCTV 대수를 비교합니다. CCTV 대수와 살인 검거율의 상관계수는 +0.02로 선형 관계가 거의 보이지 않습니다.",
  },
  {
    label: "인구 보정 전후",
    image: crimeDensity,
    alt: "2021년 서울 25개 구 인구 보정 전후 CCTV와 범죄",
    note: "CCTV 대수와 5대 범죄 발생 건수의 상관계수는 +0.61입니다. 인구 1천 명당 CCTV 대수와 1만 명당 발생 건수로 바꾸면 +0.66입니다.",
  },
];

export const HEATMAP_CHARTS: Chart[] = [
  {
    label: "유형별 검거율",
    image: crimeClearance,
    alt: "2021년 서울 25개 구 유형별 검거율",
    note: "전체 검거율 순으로 정렬했습니다. 단위는 %이며 색상은 100%에서 가장 밝아집니다. 100%를 넘는 8개 셀도 수치는 그대로 표시합니다.",
  },
  {
    label: "유형별 발생 지수",
    image: crimeIntensity,
    alt: "2021년 서울 25개 구 유형별 발생 지수",
    note: "유형별 최댓값을 1로 두고 밝을수록 발생 건수가 많게 표시했습니다. 종합은 다섯 지수의 단순 평균이며 이 값이 큰 구부터 정렬했습니다.",
  },
];

// 버튼으로 그래프를 하나씩 바꿔 보여 줍니다. 그래프를 누르면 새 탭에서 크게 볼 수 있습니다.
export function ChartTabs({ charts, title }: { charts: Chart[]; title: string }) {
  const [index, setIndex] = useState(0);
  const { image, alt, note } = charts[index];
  return (
    <div className="mt-3 flex flex-col gap-3">
      <div role="group" aria-label={title} className="flex flex-wrap gap-2">
        {charts.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className="cursor-pointer rounded-full border border-border px-3 py-1 text-xs hover:bg-foreground/10 aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:font-semibold aria-pressed:text-background"
          >
            {label}
          </button>
        ))}
      </div>
      <p className="text-sm break-keep text-foreground/80">{note}</p>
      <a href={image.src} target="_blank" rel="noreferrer" aria-label={`${alt} 크게 보기 (새 탭)`}>
        <Image src={image} alt={alt} className="h-auto w-full max-w-2xl rounded-xl border border-border bg-white" />
      </a>
      <p className="text-xs text-muted-foreground">그래프를 선택하면 새 탭에서 확대할 수 있습니다.</p>
    </div>
  );
}
