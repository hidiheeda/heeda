"use client";

import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// 목차 항목입니다. id는 서울시 CCTV 페이지 각 영역의 id와 같아야 합니다.
const TOC = [
  {
    group: "데이터 준비",
    items: [
      { id: "seoul-sources", number: "01", title: "데이터 수집" },
      { id: "seoul-explore", number: "02", title: "데이터 탐색" },
      { id: "seoul-geocoding", number: "03", title: "Geocoding API 실습 (선택)" },
    ],
  },
  {
    group: "데이터 분석 및 설계",
    items: [
      { id: "seoul-preprocessing", number: "04", title: "데이터 진단 및 전처리" },
      { id: "seoul-compare", number: "05", title: "자치구별 지표 비교" },
      { id: "seoul-architecture", number: "06", title: "프로젝트 아키텍처" },
    ],
  },
  {
    group: "최적화 및 시각화",
    items: [
      { id: "seoul-patterns", number: "07", title: "추천 디자인 패턴" },
      { id: "seoul-algorithms", number: "08", title: "Strategy 패턴에 추가할 최적화 알고리즘" },
      { id: "seoul-map", number: "09", title: "Folium 지도 시각화" },
    ],
  },
];

// 목차에서 고른 단계 하나만 보여 줍니다. header는 늘 보이고, sections는 id가 맞는 것만 보입니다.
export function SeoulSteps({
  header,
  sections,
}: {
  header: ReactNode;
  sections: { id: string; content: ReactNode }[];
}) {
  const [selectedId, setSelectedId] = useState(TOC[0].items[0].id);

  return (
    <>
      <SeoulToc selectedId={selectedId} onSelect={setSelectedId} />
      <section
        aria-labelledby="seoul-title"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4"
      >
        {header}
        {sections.map(({ id, content }) => (
          <div key={id} hidden={id !== selectedId}>
            {content}
          </div>
        ))}
      </section>
    </>
  );
}

function SeoulToc({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false);

  function moveTo(id: string) {
    onSelect(id);
    document.getElementById("seoul-contents")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div>
      <div className="flex justify-end">
        <Button
          type="button"
          aria-expanded={open}
          aria-controls="seoul-contents"
          onClick={() => setOpen(!open)}
          className="h-[42px] cursor-pointer gap-2 rounded-2xl bg-foreground px-3 text-[13px] font-semibold text-background hover:bg-foreground/85"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          {open ? "목차 닫기" : "목차 보기"}
        </Button>
      </div>
      <nav
        id="seoul-contents"
        aria-label="서울시 CCTV 목차"
        hidden={!open}
        className="mt-3 scroll-mt-28 rounded-2xl border border-border bg-white p-4 dark:bg-[#2e2e2e]"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {TOC.map(({ group, items }) => (
            <div key={group}>
              <p className="mb-2 px-2 text-sm font-semibold">{group}</p>
              <ol>
                {items.map(({ id, number, title }) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-current={id === selectedId ? "step" : undefined}
                      aria-controls={id}
                      onClick={() => moveTo(id)}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-2 text-sm text-muted-foreground hover:bg-neutral-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground aria-[current=step]:bg-neutral-200 aria-[current=step]:font-semibold aria-[current=step]:text-foreground sm:min-h-10 dark:hover:bg-neutral-700 dark:aria-[current=step]:bg-neutral-600"
                    >
                      <span className="tabular-nums">{number}</span>
                      <span className="text-left break-keep">{title}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
