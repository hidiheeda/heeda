"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

// 목차 항목입니다. id는 서울시 CCTV 페이지 각 영역의 id와 같아야 합니다.
const TOC = [
  {
    group: "데이터 준비",
    items: [{ id: "seoul-sources", number: "01", title: "데이터 수집" }],
  },
  {
    group: "데이터 탐색",
    items: [
      { id: "seoul-cctv", number: "02", title: "자치구별 CCTV" },
      { id: "seoul-crime", number: "03", title: "자치구별 5대 범죄" },
      { id: "seoul-population", number: "04", title: "자치구별 인구" },
    ],
  },
];

export function SeoulToc() {
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("seoul-sources");

  function moveTo(id: string) {
    setSelectedId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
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
        className="mt-3 rounded-2xl border border-border bg-white p-4 dark:bg-[#2e2e2e]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {TOC.map(({ group, items }) => (
            <div key={group}>
              <p className="mb-2 px-2 text-sm font-semibold">{group}</p>
              <ol>
                {items.map(({ id, number, title }) => (
                  <li key={id}>
                    <button
                      type="button"
                      aria-current={id === selectedId ? "step" : undefined}
                      onClick={() => moveTo(id)}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-2 text-sm text-muted-foreground hover:bg-neutral-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground aria-[current=step]:bg-neutral-200 aria-[current=step]:font-semibold aria-[current=step]:text-foreground sm:min-h-10 dark:hover:bg-neutral-700 dark:aria-[current=step]:bg-neutral-600"
                    >
                      <span className="tabular-nums">{number}</span>
                      {title}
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
