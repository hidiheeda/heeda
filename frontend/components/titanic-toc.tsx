"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTitanicStore } from "@/lib/stores";

const RESULT_ID = "titanic-preprocess-result";

// 목차 항목입니다. id는 타이타닉 페이지 각 영역의 id와 같아야 합니다.
const TOC = [
  {
    group: "데이터 준비",
    items: [
      { id: "titanic-explore", number: "01", title: "데이터 탐색" },
      { id: "titanic-features", number: "02", title: "데이터 진단 및 전처리" },
      { id: RESULT_ID, number: "03", title: "전처리 결과" },
    ],
  },
  {
    group: "모델 학습과 예측",
    items: [
      { id: "titanic-models", number: "04", title: "모델 학습" },
      { id: "titanic-predict", number: "05", title: "생존 예측" },
    ],
  },
];

export function TitanicToc() {
  const hasResult = useTitanicStore((state) => state.hasPreprocessResult);
  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState("titanic-explore");
  // 전처리 결과가 지워지면 전처리 단계를 현재 위치로 표시합니다.
  const currentId = selectedId === RESULT_ID && !hasResult ? "titanic-features" : selectedId;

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
          aria-controls="titanic-contents"
          onClick={() => setOpen(!open)}
          className="h-[42px] cursor-pointer gap-2 rounded-2xl bg-foreground px-3 text-[13px] font-semibold text-background hover:bg-foreground/85"
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          {open ? "목차 닫기" : "목차 보기"}
        </Button>
      </div>
      <nav
        id="titanic-contents"
        aria-label="타이타닉 목차"
        hidden={!open}
        className="mt-3 rounded-2xl border border-border bg-white p-4 dark:bg-[#2e2e2e]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {TOC.map(({ group, items }) => (
            <div key={group}>
              <p className="mb-2 px-2 text-sm font-semibold">{group}</p>
              <ol>
                {items.map(({ id, number, title }) => {
                  const disabled = id === RESULT_ID && !hasResult;
                  return (
                    <li key={id}>
                      <button
                        type="button"
                        aria-current={id === currentId ? "step" : undefined}
                        disabled={disabled}
                        onClick={() => moveTo(id)}
                        className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-2 text-sm text-muted-foreground hover:bg-neutral-100 hover:text-foreground focus-visible:outline-2 focus-visible:outline-foreground disabled:pointer-events-none disabled:opacity-50 aria-[current=step]:bg-neutral-200 aria-[current=step]:font-semibold aria-[current=step]:text-foreground sm:min-h-10 dark:hover:bg-neutral-700 dark:aria-[current=step]:bg-neutral-600"
                      >
                        <span className="tabular-nums">{number}</span>
                        {title}
                        {disabled && " (적용 후)"}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
