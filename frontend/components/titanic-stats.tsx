"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/api";

type Stat = { label: string; value: number | string };
type TitanicData = {
  count: number;
  test_count: number;
  survivor_count: number;
  survival_rate: number;
};

// 학습·테스트 데이터 통계를 백엔드(/api/titanic)에서 받아 보여 줍니다.
export function TitanicStats() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [statsFailed, setStatsFailed] = useState(false);

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/titanic`);
        if (!response.ok) throw new Error();
        const data: TitanicData = await response.json();
        setStats([
          { label: "학습 데이터", value: data.count },
          { label: "테스트 데이터", value: data.test_count },
          { label: "학습 데이터 생존자", value: data.survivor_count },
          { label: "학습 데이터 생존율", value: `${data.survival_rate}%` },
        ]);
      } catch {
        setStatsFailed(true);
      }
    }
    void loadStats();
  }, []);

  return (
    <>
      {statsFailed && (
        <p role="alert" className="text-sm text-destructive">
          데이터를 불러오지 못했습니다.
        </p>
      )}
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col justify-between gap-1 rounded-xl border border-border p-3"
          >
            <dt className="text-sm break-keep text-foreground/80">{stat.label}</dt>
            <dd className="text-lg font-bold">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
