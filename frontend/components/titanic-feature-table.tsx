"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { useTitanicStore } from "@/lib/stores";

// 아래 이름표의 키는 백엔드 titanic_controller.py의 Literal 값과 같아야 합니다.
const FEATURE_LABEL = {
  PassengerId: "승객 번호",
  Survived: "생존 여부",
  Pclass: "객실 등급",
  Name: "이름",
  Sex: "성별",
  Age: "나이",
  SibSp: "형제자매·배우자 수",
  Parch: "부모·자녀 수",
  Ticket: "승차권 번호",
  Fare: "운임",
  Cabin: "객실 번호",
  Embarked: "승선항",
} as const;

const DERIVED_FEATURE_LABEL = {
  Title: "호칭",
  AgeBand: "나이대",
  FareBand: "운임 밴드",
  FamilySize: "가족 수",
  IsAlone: "단독 탑승 여부",
  Deck: "갑판",
  TicketGroupSize: "동일 승차권 인원수",
  FarePerPerson: "1인당 추정 운임",
} as const;

const DATA_TYPE_LABEL = { int: "정수", float: "실수", str: "문자열" } as const;

const SCALE_LABEL = {
  nominal: { name: "명목", kind: "범주형" },
  ordinal: { name: "서열", kind: "범주형" },
  ratio: { name: "비율", kind: "수치형" },
} as const;

const METHOD_LABEL = {
  keep: "유지",
  label_encoding: "숫자로 변환(라벨 인코딩)",
  one_hot_encoding: "원-핫 인코딩",
  fill_mean: "결측치를 평균으로 채우기",
  fill_median: "결측치를 중앙값으로 채우기",
  fill_mode: "결측치를 최빈값으로 채우기",
  drop_missing: "결측치가 있는 행 삭제",
  clip_outlier: "이상치를 경계값으로 제한",
  log_transform: "로그 변환",
  width_binning: "운임 범위를 3등분",
  quantile_binning: "인원수를 4등분(사분위)",
  sum_family: "가족 수 합산",
  flag_alone: "단독 탑승 구분",
  extract_deck: "객실 첫 문자 추출",
  count_ticket: "승차권별 집계",
  split_fare: "인원별 운임 배분",
} as const;

// 숫자로 바뀌는 파생 피처의 숫자 뜻입니다. 이름에 마우스를 올리면 보입니다.
const CODE_DESCRIPTION: Partial<Record<DerivedFeatureName, string>> = {
  Title: "Mr 1, Miss 2, Mrs 3, Master 4, 성직자 5, 의사·군인 6, 귀족 7",
  AgeBand: "유아 1, 청소년 2, 청년 3, 중년 4, 노년 5, 나이 없음 0",
  FareBand: "숫자가 작을수록 비싼 운임",
};

const COLUMN_COUNT = 7;

type FeatureName = keyof typeof FEATURE_LABEL;
type DerivedFeatureName = keyof typeof DERIVED_FEATURE_LABEL;
type AnyFeatureName = FeatureName | DerivedFeatureName;
type Method = keyof typeof METHOD_LABEL;

type TitanicDerivedFeature = {
  name: DerivedFeatureName;
  data_type: keyof typeof DATA_TYPE_LABEL;
  scale: keyof typeof SCALE_LABEL;
  methods: Method[];
};

type TitanicFeature = Omit<TitanicDerivedFeature, "name"> & {
  name: FeatureName;
  is_target: boolean;
  is_recommended: boolean;
  missing_count: number;
  missing_rate: number;
  outlier: { count: number; lower_bound: number; upper_bound: number } | null;
};

type TitanicFeaturesResponse = {
  features: TitanicFeature[];
  derived_features: TitanicDerivedFeature[];
};

type TitanicPreprocessRequest = {
  methods: Partial<Record<AnyFeatureName, Method>>;
};

type TitanicPreprocessResponse = {
  row_count: number;
  columns: string[];
  preview_rows: (number | string | null)[][];
};

// 피처별 특성은 백엔드(/api/titanic/features)에서 받고, 사용 여부와 처리 방법은 사용자가 고릅니다.
// resultNumber는 결과 제목 앞에 붙는 목차 번호입니다.
export function TitanicFeatureTable({ resultNumber }: { resultNumber?: string }) {
  const [data, setData] = useState<TitanicFeaturesResponse | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [selected, setSelected] = useState<AnyFeatureName[]>([]);
  const [methods, setMethods] = useState<Partial<Record<AnyFeatureName, Method>>>({});
  const [hideExcluded, setHideExcluded] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [result, setResult] = useState<TitanicPreprocessResponse | null>(null);
  const setHasPreprocessResult = useTitanicStore((state) => state.setHasPreprocessResult);

  useEffect(() => {
    setHasPreprocessResult(result !== null);
    return () => setHasPreprocessResult(false);
  }, [result, setHasPreprocessResult]);

  useEffect(() => {
    async function loadFeatures() {
      try {
        const response = await api<TitanicFeaturesResponse>("/titanic/features");
        setData(response);
        setSelected(
          response.features.filter((feature) => !feature.is_target).map((feature) => feature.name),
        );
      } catch {
        setLoadFailed(true);
      }
    }
    void loadFeatures();
  }, []);

  if (loadFailed) {
    return (
      <p role="alert" className="mt-4 text-sm text-destructive">
        데이터를 불러오지 못했습니다.
      </p>
    );
  }
  if (!data) return <p className="mt-4 text-sm">데이터를 불러오는 중입니다.</p>;

  const { features, derived_features: derivedFeatures } = data;
  const isSelected = (feature: { name: AnyFeatureName }) => selected.includes(feature.name);
  const candidates = features.filter((feature) => !feature.is_target);
  const selectedCount = candidates.filter(isSelected).length;
  const excludedCount = candidates.length - selectedCount;
  const visibleFeatures = hideExcluded
    ? features.filter((feature) => feature.is_target || isSelected(feature))
    : features;

  // 선택을 바꾸면 이전 선택으로 만든 결과를 지웁니다.
  function clearResult() {
    setApplyError(null);
    setResult(null);
  }

  function toggleFeature(name: AnyFeatureName, checked: boolean) {
    clearResult();
    setSelected((previous) =>
      checked ? [...previous, name] : previous.filter((item) => item !== name),
    );
  }

  // 원본 피처의 선택만 바꾸고 파생 피처의 선택은 그대로 둡니다.
  function selectFeatures(names: FeatureName[]) {
    clearResult();
    setSelected([...names, ...derivedFeatures.filter(isSelected).map((feature) => feature.name)]);
  }

  // 방법이 하나뿐이거나 "유지"가 있으면 고르지 않아도 첫 번째 방법을 씁니다.
  function getMethod(feature: { name: AnyFeatureName; methods: Method[] }): Method | undefined {
    const [first] = feature.methods;
    const hasDefault = feature.methods.length === 1 || first === "keep";
    return methods[feature.name] ?? (hasDefault ? first : undefined);
  }

  async function applyPreprocess() {
    clearResult();
    const undecided = derivedFeatures.filter(
      (feature) => isSelected(feature) && !getMethod(feature),
    );
    if (undecided.length > 0) {
      const names = undecided.map((feature) => DERIVED_FEATURE_LABEL[feature.name]).join(", ");
      setApplyError(`처리 방법을 선택하거나 사용을 해제해 주세요: ${names}`);
      return;
    }

    setApplying(true);
    try {
      setResult(
        await api<TitanicPreprocessResponse>("/titanic/preprocess", {
          methods: Object.fromEntries(
            [...candidates, ...derivedFeatures]
              .filter(isSelected)
              .map((feature) => [feature.name, getMethod(feature)]),
          ),
        } satisfies TitanicPreprocessRequest),
      );
    } catch (error) {
      setApplyError(error instanceof Error ? error.message : "전처리를 적용하지 못했습니다.");
    } finally {
      setApplying(false);
    }
  }

  // 원본 피처와 파생 피처는 같은 구조의 행으로 그립니다.
  function renderFeatureRow(feature: TitanicFeature | TitanicDerivedFeature) {
    const original = "is_target" in feature ? feature : null;
    const derived = "is_target" in feature ? null : feature;
    const koreanName = original
      ? FEATURE_LABEL[original.name]
      : derived && DERIVED_FEATURE_LABEL[derived.name];
    const label = `${koreanName}(${feature.name})`;
    const isTarget = original?.is_target ?? false;
    const used = isTarget || isSelected(feature);
    const scale = SCALE_LABEL[feature.scale];
    const outlier = original?.outlier;

    return (
      <TableRow key={feature.name} className={used ? undefined : "text-muted-foreground"}>
        <TableCell>
          {isTarget ? (
            <Lock className="size-4 text-muted-foreground" aria-label="정답 컬럼이라 고정됨" />
          ) : (
            <Checkbox
              aria-label={`${label} 사용`}
              checked={used}
              disabled={applying}
              onCheckedChange={(checked) => toggleFeature(feature.name, checked)}
            />
          )}
        </TableCell>
        <TableCell
          className="font-medium"
          title={derived ? CODE_DESCRIPTION[derived.name] : undefined}
        >
          {label}
        </TableCell>
        <TableCell className="text-muted-foreground">
          {DATA_TYPE_LABEL[feature.data_type]}
        </TableCell>
        <TableCell>
          {scale.name} <span className="text-xs text-muted-foreground">{scale.kind}</span>
        </TableCell>
        <TableCell className="tabular-nums">
          {original ? `${original.missing_count}건 · ${original.missing_rate}%` : "—"}
        </TableCell>
        <TableCell className="tabular-nums">
          {outlier ? (
            <>
              {outlier.count}건
              <span className="block text-xs text-muted-foreground">
                {outlier.lower_bound} 미만 · {outlier.upper_bound} 초과
              </span>
            </>
          ) : (
            "—"
          )}
        </TableCell>
        <TableCell>
          {isTarget ? (
            <span className="font-semibold">정답 컬럼</span>
          ) : feature.methods.length === 1 ? (
            METHOD_LABEL[feature.methods[0]]
          ) : (
            <NativeSelect
              aria-label={`${label} 처리 방법`}
              value={getMethod(feature) ?? ""}
              disabled={!used || applying}
              onChange={(event) => {
                const method = event.target.value as Method;
                clearResult();
                setMethods((previous) => ({ ...previous, [feature.name]: method }));
              }}
              className="w-56"
            >
              {!getMethod(feature) && (
                <NativeSelectOption value="" disabled>
                  방법 선택
                </NativeSelectOption>
              )}
              {feature.methods.map((method) => (
                <NativeSelectOption key={method} value={method}>
                  {METHOD_LABEL[method]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          )}
        </TableCell>
      </TableRow>
    );
  }

  return (
    <>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-foreground/80">
          원본 {features.length}개 ·{" "}
          <strong className="text-foreground">선택 피처 {selectedCount}개</strong> · 제외{" "}
          {excludedCount}개 · 정답 {features.length - candidates.length}개
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={applying}
            onClick={() => selectFeatures(candidates.map((feature) => feature.name))}
          >
            전체 선택
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={applying}
            onClick={() =>
              selectFeatures(
                candidates
                  .filter((feature) => feature.is_recommended)
                  .map((feature) => feature.name),
              )
            }
          >
            추천 선택
          </Button>
          <label className="flex items-center gap-2 pl-1">
            <Checkbox checked={hideExcluded} onCheckedChange={setHideExcluded} />
            제외한 컬럼 숨기기
          </label>
        </div>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-border">
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead>사용</TableHead>
              <TableHead>컬럼</TableHead>
              <TableHead>자료형</TableHead>
              <TableHead>측정 척도</TableHead>
              <TableHead>결측 건수·비율</TableHead>
              <TableHead>이상치 후보</TableHead>
              <TableHead>처리 방법</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleFeatures.map(renderFeatureRow)}
            <TableRow className="bg-muted hover:bg-muted">
              <TableHead scope="colgroup" colSpan={COLUMN_COUNT}>
                파생 피처 · {derivedFeatures.filter(isSelected).length}개 선택
                <span className="ml-3 text-xs font-normal text-muted-foreground">
                  선택하면 전처리 결과에 함께 들어갑니다.
                </span>
              </TableHead>
            </TableRow>
            {derivedFeatures.map(renderFeatureRow)}
          </TableBody>
        </Table>
      </div>
      <p className="mt-3 text-xs text-foreground/80">
        추천 선택은{" "}
        {candidates
          .filter((feature) => !feature.is_recommended)
          .map((feature) => FEATURE_LABEL[feature.name])
          .join(", ")}
        를 제외합니다. 체크를 해제한 열은 결과 표에서 빠지며 원본은 유지됩니다.
      </p>

      <div className="mt-4 flex items-center justify-end gap-3">
        {applyError && (
          <p role="alert" className="text-sm text-destructive">
            {applyError}
          </p>
        )}
        <Button type="button" disabled={applying} onClick={applyPreprocess}>
          {applying ? "적용 중" : "전처리 적용"}
        </Button>
      </div>

      {result && (
        <section
          id="titanic-preprocess-result"
          aria-labelledby="titanic-preprocess-result-title"
          className="mt-6 scroll-mt-28"
        >
          <h2 id="titanic-preprocess-result-title" className="font-semibold">
            {resultNumber && <span className="mr-2 text-foreground/60">{resultNumber}</span>}
            전처리 결과
          </h2>
          <p role="status" className="mt-1 text-sm text-foreground/80">
            {result.row_count}행 · {result.columns.length}개 컬럼 · 앞 {result.preview_rows.length}행
            미리보기
          </p>
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                {result.columns.map((column) => (
                  <TableHead key={column}>{column}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.preview_rows.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {row.map((value, columnIndex) => (
                    <TableCell key={result.columns[columnIndex]} className="tabular-nums">
                      {value ?? "—"}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </>
  );
}
