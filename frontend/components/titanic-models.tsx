"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// 백엔드 titanic_schema.py의 TitanicModelsResponse와 같아야 합니다.
type TitanicModelScore = {
  name: string;
  accuracy: number;
  accuracy_std: number;
  f1_score: number;
  train_accuracy: number;
  is_selected: boolean;
};

type TitanicModelsResponse = {
  baseline_accuracy: number;
  models: TitanicModelScore[];
};

// 모델 비교 결과를 백엔드(/api/titanic/models)에서 받아 정확도를 막대그래프로 보여 줍니다.
export function TitanicModels() {
  const [data, setData] = useState<TitanicModelsResponse | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    async function loadModels() {
      try {
        setData(await api<TitanicModelsResponse>("/titanic/models"));
      } catch {
        setLoadFailed(true);
      }
    }
    void loadModels();
  }, []);

  if (loadFailed) {
    return (
      <p role="alert" className="mt-3 text-sm text-destructive">
        데이터를 불러오지 못했습니다.
      </p>
    );
  }
  if (!data) return <p className="mt-3 text-sm">데이터를 불러오는 중입니다.</p>;

  const bars = [
    ...data.models.map((model) => ({
      name: model.is_selected ? `${model.name} (선택)` : model.name,
      accuracy: model.accuracy,
      barClass: "bg-foreground",
    })),
    {
      name: "기준 모델 (모두 사망)",
      accuracy: data.baseline_accuracy,
      barClass: "bg-foreground/40",
    },
  ];

  return (
    <>
      <h3 className="mt-3 font-semibold">알고리즘 성능 비교</h3>
      <p className="mt-1 text-sm text-muted-foreground">정확도 · 5겹 교차 검증 10번 평균</p>
      <ul className="mt-4 flex flex-col gap-4 text-sm">
        {bars.map((bar) => (
          <li key={bar.name}>
            <div className="flex justify-between gap-3">
              <span>{bar.name}</span>
              <span className="tabular-nums">{bar.accuracy.toFixed(2)}%</span>
            </div>
            <div className="mt-2 h-2.5 rounded-full bg-foreground/10" aria-hidden="true">
              <div
                className={`h-full rounded-full ${bar.barClass}`}
                style={{ width: `${bar.accuracy}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
