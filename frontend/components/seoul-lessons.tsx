import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChartTabs, HEATMAP_CHARTS, SCATTER_CHARTS } from "@/components/seoul-charts";
import { SeoulFoliumMap } from "@/components/seoul-map";

// 서울시 CCTV 페이지 02~09 영역의 설명입니다. 강사님 사이트(naebiseo.com/seoul-cctv)의 내용을 허락받아 옮겼습니다.

const CRIME_DATA_URL = "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do";

function SubTitle({ children }: { children: ReactNode }) {
  return <h3 className="mt-6 font-semibold first:mt-3">{children}</h3>;
}

function Text({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-sm break-keep text-foreground/80">{children}</p>;
}

function Note({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 rounded-xl bg-muted p-3 text-sm break-keep text-foreground/80">{children}</p>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-primary">
      {children}
    </a>
  );
}

function SimpleTable({ label, headers, rows }: { label: string; headers: string[]; rows: string[][] }) {
  return (
    <Table aria-label={label} className="mt-3">
      <TableHeader>
        <TableRow>
          {headers.map((header) => (
            <TableHead key={header}>{header}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row[0]}>
            {row.map((cell, index) => (
              <TableCell key={index} className="whitespace-normal break-keep">
                {cell}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

// 이름과 값을 나란히 보여 주는 작은 표입니다.
function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
      {items.map(([name, value]) => (
        <div key={name} className="rounded-xl border border-border p-3">
          <dt className="text-xs text-muted-foreground">{name}</dt>
          <dd className="mt-1 font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="mt-3 overflow-x-auto rounded-xl bg-muted p-3 text-xs leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

// ── 02 데이터 탐색 ─────────────────────────────────────────

const PROFILES = [
  {
    title: "Crime · 범죄 현황",
    facts: [
      ["기간", "2014~2021년"],
      ["크기", "1,000행 × 5열"],
      ["행 구분 기준", "기준년 · 시군구 · 범죄별"],
      ["주요 수치", "발생(건), 검거(건)"],
      ["결측값", "발생 1개 · 검거 2개"],
      ["중복 행", "0행"],
    ],
    description: "2021년 125행을 자치구별로 묶어 5개 범죄 유형의 발생 건수와 검거 건수를 각각 더합니다.",
    total: "2021년 서울시 합계 · 발생 80,445건 · 검거 58,012건",
  },
  {
    title: "CCTV · 설치 현황",
    facts: [
      ["기간", "2015~2025년"],
      ["크기", "25행 × 13열"],
      ["행 구분 기준", "구분(자치구)"],
      ["주요 수치", "연도별 누적 설치 대수"],
      ["결측값", "없음"],
      ["중복 행", "0행"],
    ],
    description: "서울시 합계인 ‘계’ 행을 제외한 25개 구의 자료입니다. 매년 누적한 값이므로 2021년 열만 사용합니다.",
    total: "2021년 서울시 합계 · 누적 74,408대",
  },
  {
    title: "Population · 등록인구",
    facts: [
      ["기간", "1991~2025년"],
      ["크기", "898행 × 7열"],
      ["행 구분 기준", "통계연도 · 구명"],
      ["주요 수치", "세대수, 인구수, 남녀 인구수"],
      ["결측값", "없음"],
      ["중복 행", "0행"],
    ],
    description: "2021년 26행에서 서울시 합계인 ‘계’를 빼고 25개 구의 인구수를 사용합니다. 남녀 인구수의 합과 대조해 보세요.",
    total: "2021년 서울시 합계 · 등록인구 9,736,027명",
  },
];

export function SeoulExploreGuide() {
  return (
    <>
      <SubTitle>최종 프로젝트 데이터 분석 구조</SubTitle>
      <figure aria-label="서울시 범죄 데이터 분석 과정" className="mt-3 flex flex-col gap-2 text-sm">
        <ul className="grid grid-cols-3 gap-2 text-center">
          {[
            ["Crime", "범죄 현황"],
            ["CCTV", "설치 현황"],
            ["Population", "등록인구"],
          ].map(([name, label]) => (
            <li key={name} className="rounded-xl border border-border p-3">
              <p className="font-semibold">{name}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </li>
          ))}
        </ul>
        <div className="rounded-xl border border-border p-3 text-center">
          <p className="font-semibold">Data Preprocessing</p>
          <p className="text-xs text-muted-foreground">컬럼 정리 · 자치구 이름 통일 · 결측치 처리</p>
        </div>
        <div className="rounded-xl border border-border p-3 text-center">
          <p className="font-semibold">Data Merge</p>
          <p className="text-xs text-muted-foreground">자치구를 공통 키로 병합</p>
          <code className="mt-2 block overflow-x-auto rounded-lg bg-muted p-2 text-xs">
            pd.merge(crime, cctv, on=&quot;district&quot;).merge(population, on=&quot;district&quot;)
          </code>
        </div>
        <div className="rounded-xl bg-foreground p-3 text-center text-background">
          <p className="font-semibold">서울시 범죄 데이터 분석</p>
          <p className="text-xs opacity-80">25개 자치구 통합 데이터</p>
          <ul className="mt-2 flex flex-wrap justify-center gap-1.5 text-xs">
            {["범죄 발생률", "범죄 검거율", "인구 대비 CCTV 비율", "CCTV와 범죄의 상관관계"].map((item) => (
              <li key={item} className="rounded-full bg-background/15 px-2 py-0.5">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </figure>
      <Text>
        같은 연도의 자료를 고른 뒤 자치구 이름을 맞추고 각 자료를 자치구당 한 행으로 정리합니다. 자치구명(district)으로
        병합한 뒤 25개 구가 한 번씩 나오는지 확인하세요.
      </Text>
      <Note>
        <strong>해석할 때 주의하세요.</strong> 공식 범죄 통계는 경찰관서 주소지를 기준으로 자치구를 분류하므로 실제 사건
        발생지와 다를 수 있습니다. CCTV 설치 대수와 범죄 발생률 사이에 상관관계가 있어도 인과관계를 단정할 수 없습니다.
      </Note>

      <SubTitle>데이터별 프로파일링</SubTitle>
      <Text>
        범죄 자료는 2021년까지 있어 세 파일의 공통 기간 중 가장 최근인 2021년을 사용합니다. 지역 열에 자치구가 있으면
        04로, 경찰서 이름만 있다면 03으로 이동하세요.
      </Text>
      <ul className="mt-3 grid gap-4 lg:grid-cols-3">
        {PROFILES.map(({ title, facts, description, total }) => (
          <li key={title} className="flex flex-col gap-2 rounded-xl border border-border p-4 text-sm">
            <h4 className="font-semibold">{title}</h4>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              {facts.map(([name, value]) => (
                <div key={name} className="contents">
                  <dt className="text-muted-foreground">{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="break-keep text-foreground/80">{description}</p>
            <p className="mt-auto rounded-lg bg-muted p-2 text-xs font-medium">{total}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

// ── 03 Geocoding API 실습 (선택) ──────────────────────────────

const GEOCODING_FLOW = [
  ["Extract", "범죄·CCTV·인구 자료 수집"],
  ["Preprocessing", "원본 데이터 전처리"],
  ["Geocoding", "Google Maps API로 경찰서 위치 조회"],
  ["Aggregation", "경찰서별 데이터를 자치구별로 집계"],
  ["Integration", "자치구명으로 세 자료 병합"],
  ["Analysis", "통계 및 상관관계 분석"],
  ["Optimization", "2027년 CCTV 최적 배분"],
  ["Visualization", "Folium 지도와 분석 결과 출력"],
];

export function SeoulGeocoding() {
  return (
    <>
      <Text>
        PinkWink 실습처럼 경찰서별 범죄 자료에 경찰서 이름만 있다면 먼저 주소를 찾고 자치구를 확인합니다. 주소를 위도와
        경도로 바꾸는 과정을 <strong>지오코딩(Geocoding)</strong>이라고 합니다. 이번 자료에는 이미 자치구가 있으므로 위치
        조회를 건너뛰고 04에서 전처리를 진행해도 됩니다.
      </Text>

      <SubTitle>1. Google Maps API의 역할</SubTitle>
      <Text>
        이름만 알 때는{" "}
        <ExternalLink href="https://developers.google.com/maps/documentation/places/web-service/text-search">
          Places API의 Text Search
        </ExternalLink>
        로 주소와 좌표를 찾습니다. 주소가 있고 좌표가 필요할 때는{" "}
        <ExternalLink href="https://developers.google.com/maps/documentation/geocoding/requests-geocoding">
          Geocoding API
        </ExternalLink>
        를 사용합니다. 검색 결과에 좌표가 있으면 다시 변환할 필요가 없습니다.
      </Text>
      <div className="grid gap-4 md:grid-cols-2">
        <SimpleTable
          label="경찰서 위치 조회 예시"
          headers={["데이터", "예시"]}
          rows={[
            ["경찰서 명칭", "서울종로경찰서"],
            ["주소", "API 조회 결과"],
            ["위도", "API 조회 결과"],
            ["경도", "API 조회 결과"],
            ["자치구", "종로구"],
          ]}
        />
        <SimpleTable
          label="기술별 역할"
          headers={["기술", "역할"]}
          rows={[
            ["Google Places API", "경찰서 이름으로 주소와 위치 검색"],
            ["Google Geocoding API", "주소를 위도·경도로 변환"],
            ["Pandas", "경찰서별 자료를 자치구별로 집계"],
            ["Folium", "분석 결과를 지도에 시각화"],
          ]}
        />
      </div>

      <SubTitle>2. 경찰서별 자료의 분석 흐름</SubTitle>
      <ol className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
        {GEOCODING_FLOW.map(([step, description], index) => (
          <li key={step} className="rounded-xl border border-border p-3">
            <p className="text-xs text-muted-foreground tabular-nums">{index + 1}</p>
            <p className="font-semibold">{step}</p>
            <p className="break-keep text-foreground/80">{description}</p>
          </li>
        ))}
      </ol>

      <SubTitle>3. 실습 전 확인할 사항</SubTitle>
      <Note>
        <strong>집계 기준</strong> · <ExternalLink href={CRIME_DATA_URL}>서울시 5대 범죄 통계</ExternalLink>는 경찰관서
        주소지 기준으로 자치구를 분류합니다. 경찰서 좌표를 실제 사건 발생 위치로 해석하지 마세요. 외부 API를 연결하는
        방법은 06의 Adapter 설계에서 살펴봅니다.
      </Note>
      <Note>
        <strong>학생 결제 금지</strong> · 이 화면은 API를 호출하지 않습니다. 학생은 결제 수단을 등록하지 않고 예시로
        학습합니다.
      </Note>
      <Text>
        실제 연동에는 결제 설정이 필요합니다. Google 표준 종량제의 월 무료 한도는 Geocoding 10,000건, Text Search Pro
        5,000건입니다. 요청 필드에 따라 요금 등급이 달라지고 한도 초과 시 비용이 발생하므로 강사는 실습 전에{" "}
        <ExternalLink href="https://developers.google.com/maps/billing-and-pricing/pricing">공식 요금표</ExternalLink>와
        남은 사용량을 확인하세요.
      </Text>
    </>
  );
}

// ── 04 데이터 진단 및 전처리 ──────────────────────────────────

const INDICATORS = [
  ["CCTV 밀도", "설치 대수 ÷ 인구 × 1,000", "인구 1천 명당 3.80대"],
  ["범죄 발생률", "발생 건수 ÷ 인구 × 10,000", "인구 1만 명당 71.00건"],
  ["전체 검거율", "검거 건수 합 ÷ 발생 건수 합 × 100", "3,266 ÷ 4,714 × 100 ≈ 69.28%"],
  ["유형별 발생 지수", "발생 건수 ÷ 해당 유형의 25개 구 최댓값", "강도 7건 ÷ 25건 = 0.28"],
];

export function SeoulPreprocessing() {
  return (
    <>
      <Facts
        items={[
          ["공통 기준연도", "2021년"],
          ["병합 결과", "25개 구"],
          ["누락된 구", "0개"],
          ["중복된 구", "0개"],
        ]}
      />

      <SubTitle>1. 자료마다 한 행이 뜻하는 범위 맞추기</SubTitle>
      <Text>
        02의 세 파일에서 공통으로 제공하는 가장 최근 연도인 2021년을 선택합니다. 범죄 자료를 그대로 병합하면 같은 구의
        인구와 CCTV 대수가 다섯 번씩 반복됩니다. 먼저 자치구당 한 행으로 정리하세요.
      </Text>
      <SimpleTable
        label="2021년 자료별 전처리"
        headers={["자료", "대상", "지역 열", "처리 방법"]}
        rows={[
          ["범죄", "125행", "시군구", "자치구별 5개 범죄 유형을 열로 펼치고 발생·검거 건수를 구분합니다."],
          ["CCTV", "25행", "구분", "‘계’와 하단 주석을 제외하고 2021년 누적 설치 대수만 남깁니다."],
          ["인구", "26행", "구명", "서울시 합계 ‘계’를 빼고 자치구별 인구수 25개를 남깁니다."],
        ]}
      />

      <SubTitle>2. 병합 전에 결측과 중복 확인하기</SubTitle>
      <Text>
        세 자료의 지역 열을 district로 통일하고 양끝 공백을 지웁니다. 숫자에 쉼표가 있으면 제거한 뒤 숫자형으로
        변환합니다. 빈칸은 0건과 구분하고, 같은 구와 범죄 유형이 두 번 나오면 원본을 확인합니다.
      </Text>
      <Text>
        전체 범죄 자료에서 발견한 빈칸 3개는 2017년과 2020년에 있습니다. 2021년에는 25개 구 모두 5개 유형의 발생·검거
        건수가 있어 값을 대체하지 않았습니다.
      </Text>
      <h4 className="mt-4 text-sm font-semibold">병합 예시 · 송파구</h4>
      <Text>강간·강제추행 247건 + 강도 7건 + 살인 3건 + 절도 2,024건 + 폭력 2,433건</Text>
      <Facts
        items={[
          ["발생", "4,714건"],
          ["검거", "3,266건"],
          ["CCTV", "2,520대"],
          ["인구", "663,965명"],
        ]}
      />

      <SubTitle>3. 05에서 비교할 지표 만들기</SubTitle>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {INDICATORS.map(([name, formula, example]) => (
          <li key={name} className="rounded-xl border border-border p-4 text-sm">
            <h4 className="font-semibold">{name}</h4>
            <p className="mt-1 font-mono text-xs">{formula}</p>
            <p className="mt-2 text-muted-foreground">송파구 · {example}</p>
          </li>
        ))}
      </ul>
      <Text>
        발생 지수는 범죄 유형별 규모 차이를 줄이기 위한 값입니다. 인구를 반영한 발생률과 구분하세요. 검거율은 발생
        건수가 0이면 계산하지 않고, 100%를 넘더라도 원래 값을 보존합니다.
      </Text>
    </>
  );
}

// ── 05 자치구별 지표 비교 ────────────────────────────────────

export function SeoulCompare() {
  return (
    <>
      <SubTitle>1. 산점도로 상관관계 읽기</SubTitle>
      <Text>
        04에서 정리한 2021년 서울 25개 구를 비교합니다. 점 하나는 자치구 한 곳, 선은 선형 회귀선, 음영은 회귀선의 95%
        신뢰구간입니다.
      </Text>
      <Text>
        피어슨 상관계수 r이 +1에 가까우면 두 값이 함께 커지고, −1에 가까우면 한 값이 커질 때 다른 값은 작아지는 경향이
        있습니다. 0에 가까울수록 선형 관계가 약합니다.
      </Text>
      <ChartTabs charts={SCATTER_CHARTS} title="상관관계 그래프 선택" />
      <Note>
        <strong>상관관계와 인과관계</strong> · 사건이 많은 곳에 CCTV를 더 설치했을 수도 있습니다. 한 해의 상관계수만으로
        설치 효과를 판단할 수 없습니다. 설치 전후의 변화와 유동인구 등 다른 요인을 함께 살펴보세요.
      </Note>

      <SubTitle>2. 히트맵으로 25개 구 비교하기</SubTitle>
      <Text>
        행은 자치구, 열은 범죄 유형입니다. 같은 열을 위아래로 읽고 두 화면에서 구별 순서가 어떻게 달라지는지 확인하세요.
      </Text>
      <ChartTabs charts={HEATMAP_CHARTS} title="히트맵 선택" />
      <Note>
        <strong>종로구의 485.3%는 왜 나올까요?</strong> 강간·강제추행 발생 156건에 검거 757건을 나눈 값입니다.{" "}
        <ExternalLink href={CRIME_DATA_URL}>서울시 통계</ExternalLink>는 경찰관서 주소지 기준이며 서울지방경찰청의 검거
        건수도 종로구에 포함합니다. 이 비율을 개별 사건의 해결 확률로 해석하지 마세요.
      </Note>

      <SubTitle>어떤 구에 먼저 배분할까요?</SubTitle>
      <Text>
        인구 대비 발생률 40%, CCTV 부족도 30%, 인구수 20%, 검거율 보완 필요도 10%로 가중치를 정해 봅시다. 각 지표의
        최솟값을 0, 최댓값을 1로 맞추고, CCTV 밀도와 검거율은 낮을수록 점수가 높도록 1에서 뺍니다.
      </Text>
      <Text>
        각 점수에 가중치를 곱해 더한 값이 구별 치안 수요 점수입니다. 가중치는 실습용 가정입니다. 비중을 바꾸면 어느 구의
        우선순위가 달라질까요?
      </Text>
      <p className="mt-3 text-xs text-muted-foreground">
        자료는 01의 서울시 공개 파일을 사용했습니다.{" "}
        <ExternalLink href="https://puppy-foot-it.tistory.com/155">Seaborn 범죄 분석 실습</ExternalLink>을 참고해 2021년
        기준으로 다시 그렸습니다.
      </p>
    </>
  );
}

// ── 06 프로젝트 아키텍처 ─────────────────────────────────────

const BACKEND_FOLDERS = [
  ["builder", ["allocation_builder.py"]],
  [
    "strategy",
    [
      "allocation_strategy.py",
      "equal_strategy.py",
      "proportional_strategy.py",
      "weighted_strategy.py",
      "greedy_strategy.py",
      "integer_programming_strategy.py",
    ],
  ],
  ["handler", ["allocation_handler.py", "budget_handler.py", "constraint_handler.py", "fairness_handler.py"]],
  ["model", ["seoul_model.py", "allocation_request.py", "allocation_result.py"]],
  ["service", ["analysis_service.py", "allocation_service.py", "seoul_service.py"]],
  ["controller", ["seoul_controller.py"]],
] as const;

const CALL_STEPS = [
  ["Builder", "배분 조건 구성", "05의 치안 수요 점수와 총 1,000대, 구별 10~150대 조건을 묶습니다."],
  ["Strategy", "배분 알고리즘 실행", "균등 배분이나 인구 비례 배분 등 선택한 방식으로 구별 대수를 계산합니다."],
  ["Handler", "제약조건 검증", "배분안이 예산과 자치구별 제한, 형평성 기준을 충족하는지 확인합니다."],
];

const ADAPTER_TREE = `backend/seoul/
├── adapter/
│   ├── geocoding_adapter.py
│   └── google_maps_adapter.py
└── service/
    ├── extract_service.py
    ├── preprocessing_service.py
    ├── geocoding_service.py
    ├── aggregation_service.py
    └── visualization_service.py`;

export function SeoulArchitecture() {
  return (
    <>
      <SubTitle>백엔드 폴더 설계안</SubTitle>
      <code className="mt-2 inline-block rounded-lg bg-muted px-2 py-1 text-xs">backend/seoul/</code>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {BACKEND_FOLDERS.map(([folder, files]) => (
          <li key={folder} className="rounded-xl border border-border p-3 text-sm">
            <p className="font-semibold">{folder}/</p>
            <ul className="mt-1 font-mono text-xs text-foreground/80">
              {files.map((file) => (
                <li key={file}>{file}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <SubTitle>호출 흐름</SubTitle>
      <ol className="mt-3 flex flex-col gap-2 text-sm">
        <li className="rounded-xl border border-border p-3 text-center font-semibold">Next.js</li>
        <li className="rounded-xl border border-border p-3 text-center">
          <p className="font-semibold">SeoulController</p>
          <p className="text-xs text-muted-foreground">API 요청 및 응답</p>
        </li>
        <li className="rounded-xl bg-foreground p-3 text-background">
          <p className="text-center font-semibold">SeoulService · Facade</p>
          <p className="text-center text-xs opacity-80">하나의 요청을 받아 조건 구성부터 결과 검증까지 조율합니다.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {CALL_STEPS.map(([name, role, description]) => (
              <li key={name} className="rounded-lg bg-background/15 p-3">
                <h4 className="font-semibold">
                  {name} <span className="font-normal opacity-80">{role}</span>
                </h4>
                <p className="mt-1 text-xs break-keep opacity-90">{description}</p>
              </li>
            ))}
          </ul>
        </li>
      </ol>

      <SubTitle>03 선택 실습을 연결할 때 · Adapter</SubTitle>
      <CodeBlock>{ADAPTER_TREE}</CodeBlock>
      <Text>
        경찰서 이름으로 위치를 조회할 때만 이 파일들을 추가합니다. GeocodingService는 GeocodingAdapter에 조회를 요청하고,
        GoogleMapsAdapter는 결과를 주소·위도·경도로 정리합니다. 카카오맵이나 네이버 지도로 바꿀 때도 어댑터만 교체하면
        집계와 배분 로직을 유지할 수 있습니다.
      </Text>
    </>
  );
}

// ── 07 추천 디자인 패턴 ──────────────────────────────────────

const PATTERN_FLOW: { title: string; description: string; items?: string[] }[] = [
  { title: "사용자 질문", description: "“치안 수요에 맞춰 CCTV 1,000대를 어떻게 나눌까?”" },
  { title: "Builder", description: "설치 대수 · 목표 · 최소 및 최대 배분량" },
  { title: "Facade — SeoulService", description: "전체 의사결정 과정 제어" },
  {
    title: "Strategy",
    description: "배분 및 최적화 알고리즘 선택",
    items: ["균등 배분", "가중치 배분", "탐욕 알고리즘", "정수계획법"],
  },
  { title: "Chain of Responsibility", description: "총량 검증 → 지역별 제약 검증 → 형평성 검증" },
  { title: "최적화 결과", description: "25개 자치구별 신규 CCTV 배분안" },
];

const BUILDER_EXAMPLE = `request = (
    AllocationBuilder()
    .set_year(2027)
    .set_total_cctv(1000)
    .set_minimum_per_district(10)
    .set_maximum_per_district(150)
    .set_objective("maximize_demand_coverage")
    .build()
)`;

export function SeoulPatterns() {
  return (
    <>
      <SimpleTable
        label="추천 디자인 패턴"
        headers={["디자인 패턴", "적용 대상", "우선순위"]}
        rows={[
          ["Strategy", "CCTV 배분 알고리즘 교체", "필수"],
          ["Builder", "예산, 설치 대수, 가중치, 제약조건 구성", "필수"],
          ["Chain of Responsibility", "배분 조건의 단계별 검증", "추천"],
          ["Facade", "전체 분석 및 최적화 과정 제어", "추천"],
          ["Template Method", "배분 알고리즘의 공통 실행 절차", "추천"],
          ["Command", "배분 시뮬레이션 실행 및 이력 관리", "확장"],
        ]}
      />

      <SubTitle>디자인 패턴 결합 구조</SubTitle>
      <ol className="mt-3 flex flex-col gap-2 text-sm">
        {PATTERN_FLOW.map(({ title, description, items }, index) => (
          <li key={title} className="flex gap-3 rounded-xl border border-border p-3">
            <span className="text-muted-foreground tabular-nums">{index + 1}</span>
            <div>
              <h4 className="font-semibold">{title}</h4>
              <p className="break-keep text-foreground/80">{description}</p>
              {items && (
                <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
                  {items.map((item) => (
                    <li key={item} className="rounded-full bg-muted px-2 py-0.5">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>

      <SubTitle>Builder 패턴 적용 예시</SubTitle>
      <Text>이번 실습의 핵심은 Builder입니다. 사용자의 질문을 프로그램이 계산할 수 있는 조건으로 변환합니다.</Text>
      <CodeBlock>{BUILDER_EXAMPLE}</CodeBlock>
      <Text>사용자는 다음과 같이 배분 조건을 요청할 수 있습니다.</Text>
      <ul className="mt-2 list-disc pl-5 text-sm text-foreground/80">
        <li>CCTV 1,000대를 배분해 줘.</li>
        <li>모든 자치구에 최소 10대씩 배분해 줘.</li>
        <li>특정 자치구에 전체 물량의 15%를 초과해 배분하지 마.</li>
        <li>치안 수요와 지역 간 형평성을 동시에 고려해 줘.</li>
      </ul>
      <Text>
        Builder는 여러 조건을 하나의 요청 객체로 묶습니다. 예시에서는 전체 1,000대의 15%인 150대를 자치구별 상한으로
        설정합니다.
      </Text>
    </>
  );
}

// ── 08 Strategy 패턴에 추가할 최적화 알고리즘 ─────────────────────

export function SeoulAlgorithms() {
  return (
    <>
      <SimpleTable
        label="최적화 알고리즘 비교"
        headers={["알고리즘", "설명", "난이도"]}
        rows={[
          ["Equal Allocation", "균등 배분", "초급"],
          ["Proportional Allocation", "인구 및 지표 비례 배분", "초급"],
          ["Weighted Allocation", "복합 가중치 배분", "초급"],
          ["Greedy Algorithm", "추정되는 추가 효과가 가장 큰 곳부터 배분", "중급"],
          ["Integer Programming", "정수 단위의 제약조건 기반 최적화", "중급"],
          ["Genetic Algorithm", "복수의 목적을 고려한 탐색", "고급"],
        ]}
      />
      <Text>이번 수업의 핵심 알고리즘으로 정수계획법(Integer Programming)을 추천합니다.</Text>
      <Text>CCTV는 한 대씩 설치해야 하고, 전체 1,000대와 자치구별 배분 한도를 동시에 지켜야 하기 때문입니다.</Text>

      <SubTitle>수학적 최적화 모델</SubTitle>
      <Text>서울시 25개 자치구에 추가로 설치할 CCTV 대수를 각각 𝑥₁, 𝑥₂, …, 𝑥₂₅로 정의합니다.</Text>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border p-4 text-sm">
          <h4 className="font-semibold">제약조건</h4>
          <p role="math" aria-label="25개 자치구에 배분하는 수량의 합은 1,000대" className="mt-2 font-serif text-base">
            ∑<sub>i=1</sub>
            <sup>25</sup> 𝑥<sub>𝑖</sub> = 1000
          </p>
          <p role="math" aria-label="각 자치구에는 10대 이상 150대 이하의 정수를 배분" className="mt-1 font-serif text-base">
            10 ≤ 𝑥<sub>𝑖</sub> ≤ 150,　𝑥<sub>𝑖</sub> ∈ ℤ
          </p>
        </div>
        <div className="rounded-xl border border-border p-4 text-sm">
          <h4 className="font-semibold">목적함수</h4>
          <p role="math" aria-label="25개 자치구의 가중 치안 수요 충족도 합계 최대화" className="mt-2 font-serif text-base">
            Maximize　∑<sub>i=1</sub>
            <sup>25</sup> 𝑓<sub>𝑖</sub>(𝑥<sub>𝑖</sub>)
          </p>
        </div>
      </div>
      <Text>
        실습에서는 𝑓<sub>𝑖</sub>(𝑥<sub>𝑖</sub>)를 05의 구별 치안 수요 점수에 추가 설치 대수를 곱한 값으로 둡니다.
      </Text>
      <Text>
        이 기준에서는 25개 구에 10대씩 먼저 배분하고 남은 750대를 수요 점수가 높은 구부터 150대 한도까지 채우면 됩니다.
        이 점수는 배분 우선순위를 나타냅니다. 실제 범죄 감소 효과는 별도의 검증이 필요합니다.
      </Text>
    </>
  );
}

// ── 09 Folium 지도 시각화 ────────────────────────────────────

export function SeoulMap() {
  return (
    <>
      <SeoulFoliumMap />

      <SubTitle>서울 CCTV 배분에서 AI 의사결정 에이전트까지</SubTitle>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        <li className="rounded-xl border border-border p-4 text-sm">
          <h4 className="font-semibold">Seoul — 자원 배분 최적화</h4>
          <p className="mt-1 text-xs text-muted-foreground">Strategy · Builder · Chain of Responsibility · Facade</p>
          <p className="mt-2 break-keep text-foreground/80">
            총량과 자치구별 한도를 지키면서 배분 목표에 가장 잘 맞는 안을 찾습니다.
          </p>
        </li>
        <li className="rounded-xl border border-border p-4 text-sm">
          <h4 className="font-semibold">AI Agent — 자연어 기반 의사결정</h4>
          <p className="mt-1 text-xs text-muted-foreground">Command · Builder · Strategy · Facade</p>
          <p className="mt-2 break-keep text-foreground/80">사용자의 자연어 질문을 실행 가능한 분석 요청으로 바꿉니다.</p>
        </li>
      </ul>
      <Note>
        “2027년에 CCTV 1,000대를 구별로 10~150대씩, 치안 수요에 맞춰 배분해 줘.” 향후 LLM을 연결해 AI 에이전트로
        확장하면 Builder가 요청 조건을 묶고, Strategy가 배분안을 계산하고, Handler가 제약조건을 검증한 뒤 Folium 지도에
        결과를 표시할 수 있습니다.
      </Note>
    </>
  );
}
