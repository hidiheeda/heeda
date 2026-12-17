"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

// 백엔드 seoul_model.py의 CctvResponse, CrimeResponse, PopulationResponse와 같아야 합니다.
type DistrictResponse<Key extends string> = {
  year: number;
  districts: ({ district: string } & Record<Key, number>)[];
};

type Series<Key extends string> = { key: Key; label: string; barClass: string };

type DistrictBarsProps<Key extends string> = {
  path: string;
  description: string;
  unit: string;
  // 첫 번째 항목이 많은 순서로 보여 줍니다. 두 개 이상이면 색 설명이 붙습니다.
  series: Series<Key>[];
};

// 자치구별 값을 백엔드에서 받아 막대그래프로 보여 줍니다.
function DistrictBars<Key extends string>({
  path,
  description,
  unit,
  series,
}: DistrictBarsProps<Key>) {
  const [data, setData] = useState<DistrictResponse<Key> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    async function loadDistricts() {
      try {
        setData(await api<DistrictResponse<Key>>(path));
      } catch {
        setLoadFailed(true);
      }
    }
    void loadDistricts();
  }, [path]);

  if (loadFailed) {
    return (
      <p role="alert" className="mt-3 text-sm text-destructive">
        데이터를 불러오지 못했습니다.
      </p>
    );
  }
  if (!data) return <p className="mt-3 text-sm">데이터를 불러오는 중입니다.</p>;

  const sortKey = series[0].key;
  const rows = [...data.districts].sort((a, b) => b[sortKey] - a[sortKey]);
  // 가장 큰 값을 막대의 전체 길이로 삼습니다.
  const max = Math.max(...rows.flatMap((row) => series.map(({ key }) => row[key])));

  return (
    <>
      <p className="mt-1 text-sm text-muted-foreground">
        {data.year}년 기준 · {description}
      </p>
      {series.length > 1 && (
        <ul className="mt-3 flex gap-4 text-sm" aria-label="색 설명">
          {series.map(({ key, label, barClass }) => (
            <li key={key} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", barClass)} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      )}
      <ol className="mt-4 gap-8 text-sm sm:columns-2">
        {rows.map((row) => (
          <li key={row.district} className="mb-4 break-inside-avoid">
            <div className="flex justify-between gap-3">
              <span>{row.district}</span>
              <span className="text-right tabular-nums">
                {series
                  .map(({ key, label }) =>
                    series.length > 1
                      ? `${label} ${row[key].toLocaleString("ko-KR")}`
                      : row[key].toLocaleString("ko-KR"),
                  )
                  .join(" · ")}
                {unit}
              </span>
            </div>
            <div className="mt-2 flex flex-col gap-0.5" aria-hidden="true">
              {series.map(({ key, barClass }) => (
                <div
                  key={key}
                  className={cn("rounded-r-sm", series.length > 1 ? "h-1.5" : "h-2.5", barClass)}
                  style={{ width: `${(row[key] / max) * 100}%` }}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export function SeoulCctv() {
  return (
    <DistrictBars
      path="/cctv"
      description="CCTV가 많은 순서"
      unit="대"
      series={[{ key: "cctv_count", label: "CCTV", barClass: "bg-foreground" }]}
    />
  );
}

export function SeoulCrime() {
  return (
    <DistrictBars
      path="/crime"
      description="발생 건수가 많은 순서"
      unit="건"
      series={[
        { key: "crime_count", label: "발생", barClass: "bg-foreground/40" },
        { key: "arrest_count", label: "검거", barClass: "bg-primary" },
      ]}
    />
  );
}

export function SeoulPopulation() {
  return (
    <DistrictBars
      path="/population"
      description="인구가 많은 순서"
      unit="명"
      series={[{ key: "population", label: "인구", barClass: "bg-foreground" }]}
    />
  );
}
