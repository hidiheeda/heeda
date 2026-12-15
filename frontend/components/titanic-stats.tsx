"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// key는 백엔드 ExtractService.extract_train_data()가 돌려주는 키와 같아야 합니다.
const DATA_SUMMARY = [
  { label: "학습 데이터", key: "count", unit: "명", href: "/titanic/passengers" },
  { label: "테스트 데이터", key: "test_count", unit: "명", href: "/titanic/test" },
  { label: "학습 데이터 생존자", key: "survivor_count", unit: "명", href: "/titanic/survivors" },
  { label: "학습 데이터 생존율", key: "survival_rate", unit: "%" },
] as const;

type TitanicSummary = Record<(typeof DATA_SUMMARY)[number]["key"], number>;

// 학습·테스트 데이터 통계를 백엔드(/api/titanic)에서 받아 보여 줍니다.
export function TitanicStats() {
  const [summary, setSummary] = useState<TitanicSummary | null>(null);
  const [statsFailed, setStatsFailed] = useState(false);

  useEffect(() => {
    async function loadStats() {
      try {
        setSummary(await api<TitanicSummary>("/titanic"));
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
      {summary && (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {DATA_SUMMARY.map((item) => (
            <div
              key={item.key}
              className="flex flex-col justify-between gap-1 rounded-xl border border-border p-3"
            >
              <dt className="text-sm break-keep text-foreground/80">{item.label}</dt>
              <dd className="text-lg font-bold">
                {"href" in item ? (
                  <Link href={item.href} className="underline underline-offset-4 hover:text-primary">
                    {summary[item.key]}
                    {item.unit}
                  </Link>
                ) : (
                  <>
                    {summary[item.key]}
                    {item.unit}
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <Link
        href="#titanic-features"
        className="mt-3 inline-block text-sm underline underline-offset-4 hover:text-primary"
      >
        피처 엔지니어링
      </Link>
    </>
  );
}
