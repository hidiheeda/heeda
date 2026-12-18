"use client";

import { useState, type FormEvent, type PointerEvent } from "react";
import { RotateCcw, Send, SlidersHorizontal } from "lucide-react";
import { ChartTabs, HEATMAP_CHARTS, SCATTER_CHARTS } from "@/components/seoul-charts";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  DISTRICTS,
  INDICATORS,
  MAP_HEIGHT,
  MAP_WIDTH,
  POLICE_STATIONS,
  QUINTILE_COLORS,
  QUINTILES,
  type District,
  type IndicatorKey,
} from "@/components/seoul-map-data";
import {
  api,
  type AllocationRequest,
  type AllocationResponse,
  type AllocationStrategyName,
} from "@/lib/api";

// seoul_map.html(Folium 지도)을 SVG로 옮긴 지도입니다. 지표를 고르면 구의 색이 5분위로 바뀝니다.
// 위쪽 시뮬레이션 설정을 전송하면 백엔드(/api/seoul/allocation)가 예상 검거율이 가장 높아지도록 신규 CCTV를 구별로 나눕니다.
// 결과는 설정 카드 아래 표에 보여 주고, 지도에는 '신규 배분' 지표로 칠합니다.

type Hover = { kind: "district"; district: District } | { kind: "police"; name: string };

const TABS = [
  { id: "map", label: "자치구 지도" },
  { id: "scatter", label: "범죄 상관관계" },
  { id: "heatmap", label: "유형별 히트맵" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const STRATEGIES: { value: AllocationStrategyName; label: string }[] = [
  { value: "equal", label: "균등 배분" },
  { value: "proportional", label: "비례 배분" },
  { value: "weighted", label: "가중치 배분" },
  { value: "greedy", label: "탐욕 알고리즘" },
  { value: "integer_programming", label: "정수계획법" },
  { value: "genetic", label: "유전 알고리즘" },
];

const DEFAULT_SETTINGS: AllocationRequest = {
  year: 2027,
  total_count: 1000,
  min_per_district: 10,
  max_per_district: 150,
  strategy: "integer_programming",
};

type SliderKey = "total_count" | "min_per_district" | "max_per_district";

const SLIDERS: { key: SliderKey; label: string; max: number; step: number }[] = [
  { key: "total_count", label: "신규 설치 목표(대)", max: 5000, step: 1 },
  { key: "min_per_district", label: "자치구별 최소(대)", max: 200, step: 1 },
  { key: "max_per_district", label: "자치구별 최대(대)", max: 200, step: 1 },
];

// "3,458건" 같은 표시용 값에서 숫자만 꺼냅니다.
function toNumber(text: string) {
  return Number(text.replace(/[^\d.]/g, ""));
}

function formatNumber(value: number, digits = 0) {
  return value.toLocaleString("ko-KR", { maximumFractionDigits: digits });
}

// 전송 결과가 있을 때만 생기는 지도 지표입니다.
type LayerKey = IndicatorKey | "added";

function formatRate(value: number) {
  return `${value.toFixed(2)}%`;
}

// 신규 배분 대수를 5분위(0~4)로 나눕니다. 자기보다 적게 받은 구의 수로 정하므로 같은 대수는 같은 색입니다.
function addedQuintiles(result: AllocationResponse): Record<string, number> {
  const counts = result.districts.map(({ added_count }) => added_count);
  return Object.fromEntries(
    result.districts.map(({ district, added_count }) => [
      district,
      Math.floor((counts.filter((count) => count < added_count).length * 5) / counts.length),
    ]),
  );
}

const MAX: Record<IndicatorKey, number> = Object.fromEntries(
  INDICATORS.map(({ key }) => [key, Math.max(...DISTRICTS.map((district) => toNumber(district[key])))]),
) as Record<IndicatorKey, number>;

function toTexts(settings: AllocationRequest): Record<SliderKey, string> {
  return {
    total_count: String(settings.total_count),
    min_per_district: String(settings.min_per_district),
    max_per_district: String(settings.max_per_district),
  };
}

function isValidCount(text: string, max: number) {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= 1 && value <= max;
}

export function SeoulFoliumMap() {
  const [tab, setTab] = useState<TabId>("map");
  const [layer, setLayer] = useState<LayerKey>("crime");
  const [showPolice, setShowPolice] = useState(true);
  const [hover, setHover] = useState<Hover | null>(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0, flip: false });
  const [selected, setSelected] = useState<District>(DISTRICTS[0]);
  const [settings, setSettings] = useState<AllocationRequest>(DEFAULT_SETTINGS);
  // 숫자 칸에 입력 중인 글자입니다. 범위 안의 정수일 때만 settings에 반영합니다.
  const [texts, setTexts] = useState<Record<SliderKey, string>>(() => toTexts(DEFAULT_SETTINGS));
  const [result, setResult] = useState<AllocationResponse | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const response = await api<AllocationResponse>("/seoul/allocation", settings);
      setResult(response);
      setLayer("added");
    } catch (caught) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "전송에 실패했습니다.");
    } finally {
      setSending(false);
    }
  }

  function reset() {
    setSettings(DEFAULT_SETTINGS);
    setTexts(toTexts(DEFAULT_SETTINGS));
    clearMessage();
  }

  // 입력값을 바꾸면 이전 결과나 오류는 더 이상 맞지 않으므로 지웁니다.
  function clearMessage() {
    setResult(null);
    setError("");
    if (layer === "added") setLayer("crime");
  }

  function changeSettings(next: AllocationRequest) {
    setSettings(next);
    clearMessage();
  }

  function trackPointer(event: PointerEvent<SVGElement>) {
    const box = event.currentTarget.ownerSVGElement?.parentElement?.getBoundingClientRect();
    // 지도 오른쪽 절반에서는 이름표를 커서 왼쪽에 띄워 잘리지 않게 합니다.
    if (box) {
      const x = event.clientX - box.left;
      setPointer({ x, y: event.clientY - box.top, flip: x > box.width / 2 });
    }
  }

  const hovered = hover?.kind === "district" ? hover.district : null;
  const district = hovered ?? selected;

  const added = result ? addedQuintiles(result) : null;
  const addedCount = (name: string) => result?.districts.find((row) => row.district === name)?.added_count ?? 0;
  const maxAdded = result ? Math.max(...result.districts.map(({ added_count }) => added_count), 1) : 1;
  const quintileOf = (name: string) => (layer === "added" ? (added?.[name] ?? 0) : QUINTILES[layer][name]);
  const layerLabel = layer === "added" ? "신규 배분" : INDICATORS.find(({ key }) => key === layer)?.label;
  const strategyLabel = STRATEGIES.find(({ value }) => value === result?.strategy)?.label;

  return (
    <div className="mt-3 flex max-w-4xl flex-col gap-4">
      <form
        onSubmit={submit}
        aria-labelledby="allocation-title"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-muted p-4 dark:bg-[#1f1f1f]"
      >
        <div className="flex flex-wrap items-center gap-2">
          <h3 id="allocation-title" className="flex items-center gap-2 text-base font-semibold">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            시뮬레이션 설정
          </h3>
          <span className="rounded-full bg-foreground/10 px-3 py-1 text-xs">입력 예시</span>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={reset}
              disabled={sending}
              className="flex cursor-pointer items-center gap-1 rounded-full border border-border bg-background px-3 py-1.5 text-xs hover:bg-foreground/10 disabled:opacity-50"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              초기화
            </button>
            <button
              type="submit"
              disabled={sending}
              className="flex cursor-pointer items-center gap-1 rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-3" aria-hidden="true" />
              {sending ? "전송 중" : "전송"}
            </button>
          </div>
        </div>

        {/* 연도 · 슬라이더 세 개 · 전략을 한 줄에 둡니다. 좁은 화면에서는 두 줄씩 접힙니다. */}
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-[6rem_repeat(3,minmax(0,1fr))_10rem]">
          <label className="flex flex-col gap-2 text-xs font-medium">
            배분 연도
            <Input
              type="number"
              min={1}
              max={9999}
              value={settings.year}
              onChange={(event) => changeSettings({ ...settings, year: Number(event.target.value) })}
              className="bg-background font-normal"
            />
          </label>
          {SLIDERS.map(({ key, label, max, step }) => {
            const invalid = !isValidCount(texts[key], max);
            return (
              <div key={key} className="flex flex-col gap-2 text-xs font-medium">
                <label htmlFor={`allocation-${key}`}>{label}</label>
                <span className="flex h-8 items-center">
                  <input
                    type="range"
                    aria-label={label}
                    min={1}
                    max={max}
                    step={step}
                    value={settings[key]}
                    onChange={(event) => {
                      changeSettings({ ...settings, [key]: Number(event.target.value) });
                      setTexts({ ...texts, [key]: event.target.value });
                    }}
                    className="w-full cursor-pointer accent-foreground"
                  />
                </span>
                {/* 슬라이더 아래 숫자 칸으로 값을 직접 넣을 수도 있습니다. */}
                <Input
                  id={`allocation-${key}`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={max}
                  step={step}
                  required
                  value={texts[key]}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? `allocation-${key}-error` : undefined}
                  onChange={(event) => {
                    const text = event.target.value;
                    setTexts({ ...texts, [key]: text });
                    clearMessage();
                    if (isValidCount(text, max)) setSettings({ ...settings, [key]: Number(text) });
                  }}
                  className="h-8 bg-background font-normal tabular-nums"
                />
                {invalid && (
                  <p id={`allocation-${key}-error`} className="font-normal text-destructive">
                    1~{formatNumber(max)} 사이의 정수를 입력하세요.
                  </p>
                )}
              </div>
            );
          })}
          <label className="flex flex-col gap-2 text-xs font-medium">
            배분 전략
            <NativeSelect
              value={settings.strategy}
              onChange={(event) =>
                changeSettings({ ...settings, strategy: event.target.value as AllocationStrategyName })
              }
              className="w-full bg-background font-normal"
            >
              {STRATEGIES.map(({ value, label }) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </label>
        </div>

        <p className="text-xs leading-5 text-muted-foreground">
          서울 25개 구 · 전송하면 예상 검거율이 가장 높아지도록 구별 신규 CCTV를 배분해 아래 표와 지도에 표시합니다.
          검거율 효과는 인구 1천 명당 CCTV와 검거율의 로그 회귀로 가정한 실습용 추정치입니다.
        </p>
        {error && (
          <p role="alert" className="rounded-2xl bg-background p-3 text-sm text-destructive dark:bg-black">
            {error}
          </p>
        )}
        {result && (
          <section
            aria-label="구별 배분 결과"
            className="flex flex-col gap-3 rounded-2xl bg-background p-3 text-sm sm:p-4 dark:bg-black"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-semibold">
                {result.year}년 · {strategyLabel} · {formatNumber(result.total_count)}대 (구별 {result.min_per_district}~
                {result.max_per_district}대)
              </h4>
              <p role="status" className="tabular-nums">
                서울 예상 검거율 {formatRate(result.current_arrest_rate)} →{" "}
                <strong>{formatRate(result.expected_arrest_rate)}</strong>
                <span className="ml-1 text-muted-foreground">
                  (+{(result.expected_arrest_rate - result.current_arrest_rate).toFixed(2)}%p)
                </span>
              </p>
            </div>
            <div className="max-h-96 overflow-y-auto rounded-2xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-muted dark:bg-[#1f1f1f]">
                  <tr>
                    {["순위", "자치구", "현재 CCTV", "신규 배분", "예상 검거율"].map((head) => (
                      <th key={head} scope="col" className="px-3 py-2 font-medium whitespace-nowrap">
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.districts.map((row, index) => (
                    <tr key={row.district} className="border-t border-border">
                      <td className="px-3 py-2 tabular-nums">{index + 1}</td>
                      <td className="px-3 py-2 whitespace-nowrap">{row.district}</td>
                      <td className="px-3 py-2 tabular-nums">{formatNumber(row.cctv_count)}대</td>
                      <td className="px-3 py-2 font-semibold tabular-nums">+{formatNumber(row.added_count)}대</td>
                      <td className="px-3 py-2 whitespace-nowrap tabular-nums">
                        {formatRate(row.current_arrest_rate)} → {formatRate(row.expected_arrest_rate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </form>

      <div role="tablist" aria-label="지도와 분석 그래프" className="flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`seoul-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`seoul-panel-${id}`}
            onClick={() => setTab(id)}
            className="-mb-px cursor-pointer border-b-2 border-transparent px-4 py-2 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-selected:border-foreground aria-selected:font-semibold aria-selected:text-foreground"
          >
            {label}
          </button>
        ))}
      </div>

      <figure id="seoul-panel-map" role="tabpanel" aria-labelledby="seoul-tab-map" hidden={tab !== "map"}>
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1 rounded-2xl border border-border bg-white p-3">
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              role="img"
              aria-label={`서울 25개 구의 ${layerLabel} 5분위 지도`}
              className="block h-auto w-full"
              onPointerLeave={() => setHover(null)}
            >
              {DISTRICTS.map((item) => (
                <path
                  key={item.name}
                  d={item.path}
                  fill={QUINTILE_COLORS[quintileOf(item.name)]}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  className="cursor-pointer"
                  onPointerEnter={() => setHover({ kind: "district", district: item })}
                  onPointerMove={trackPointer}
                  onClick={() => setSelected(item)}
                />
              ))}
              {/* 가리킨 구와 고른 구의 테두리가 옆 구에 가려지지 않게 맨 위에 한 번 더 그립니다. */}
              {hovered && hovered !== selected && (
                <path d={hovered.path} fill="none" stroke="#222222" strokeWidth={2.5} pointerEvents="none" />
              )}
              <path d={selected.path} fill="none" stroke="#222222" strokeWidth={4} pointerEvents="none" />
              {showPolice &&
                POLICE_STATIONS.map(({ name, x, y }) => (
                  <circle
                    key={name}
                    cx={x}
                    cy={y}
                    r={5}
                    fill="#222222"
                    stroke="#ffffff"
                    strokeWidth={1.5}
                    onPointerEnter={() => setHover({ kind: "police", name })}
                    onPointerMove={trackPointer}
                  />
                ))}
            </svg>

            {hover && (
              <div
                className="pointer-events-none absolute z-10 rounded-md border border-neutral-300 bg-white px-2 py-1 text-xs font-semibold text-neutral-900 shadow"
                style={{
                  left: pointer.x + 12,
                  top: pointer.y + 12,
                  transform: pointer.flip ? "translateX(calc(-100% - 24px))" : undefined,
                }}
              >
                {hover.kind === "police" ? hover.name : hover.district.name}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted p-3 md:w-60 dark:bg-[#1f1f1f]">
            <p aria-live="polite" className="text-sm font-semibold">
              {district.name}
            </p>
            <ul role="group" aria-label="지도 지표 선택" className="flex flex-col gap-1">
              {result && added && (
                <LayerRow
                  label="신규 배분"
                  text={`${formatNumber(addedCount(district.name))}대`}
                  ratio={addedCount(district.name) / maxAdded}
                  color={QUINTILE_COLORS[added[district.name] ?? 0]}
                  pressed={layer === "added"}
                  onSelect={() => setLayer("added")}
                />
              )}
              {INDICATORS.map(({ key, label }) => (
                <LayerRow
                  key={key}
                  label={label}
                  text={district[key]}
                  ratio={toNumber(district[key]) / MAX[key]}
                  color={QUINTILE_COLORS[QUINTILES[key][district.name]]}
                  pressed={layer === key}
                  onSelect={() => setLayer(key)}
                />
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">막대 길이는 25개 구 중 최댓값 대비 비율입니다.</p>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            낮음
            {QUINTILE_COLORS.map((color) => (
              <i key={color} className="block h-3 w-4" style={{ background: color }} />
            ))}
            높음 (5분위)
          </span>
          <button
            type="button"
            aria-pressed={showPolice}
            onClick={() => setShowPolice(!showPolice)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full px-2 py-0.5 hover:bg-foreground/10 aria-[pressed=false]:opacity-50"
          >
            <i className="block size-2 rounded-full bg-foreground" aria-hidden="true" />
            경찰서 위치
          </button>
        </div>

        <figcaption className="mt-3 text-sm text-foreground/80">
          Folium 지도와 같은 자치구별 지표입니다. 범죄·검거는 2021년, CCTV·인구는 2025년 기준입니다.
        </figcaption>
      </figure>

      <div id="seoul-panel-scatter" role="tabpanel" aria-labelledby="seoul-tab-scatter" hidden={tab !== "scatter"}>
        <ChartTabs charts={SCATTER_CHARTS} title="상관관계 그래프 선택" />
      </div>
      <div id="seoul-panel-heatmap" role="tabpanel" aria-labelledby="seoul-tab-heatmap" hidden={tab !== "heatmap"}>
        <ChartTabs charts={HEATMAP_CHARTS} title="히트맵 선택" />
      </div>
    </div>
  );
}

function LayerRow({
  label,
  text,
  ratio,
  color,
  pressed,
  onSelect,
}: {
  label: string;
  text: string;
  ratio: number;
  color: string;
  pressed: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={pressed}
        onClick={onSelect}
        className="w-full cursor-pointer rounded-xl border border-transparent p-2 text-left hover:bg-foreground/5 aria-pressed:border-border aria-pressed:bg-background dark:aria-pressed:bg-black"
      >
        <span className="flex items-baseline justify-between gap-2 text-xs">
          <span className="break-keep text-foreground/80">{label}</span>
          <span className="shrink-0 font-semibold tabular-nums">{text}</span>
        </span>
        <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-foreground/10">
          <span
            className="block h-full rounded-full transition-[width] duration-300"
            style={{ width: `${Math.min(ratio, 1) * 100}%`, background: color }}
          />
        </span>
      </button>
    </li>
  );
}
