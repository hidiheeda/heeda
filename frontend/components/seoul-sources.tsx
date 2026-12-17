import { ArrowUpRight, Cctv, Siren, Users } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const SOURCES = [
  {
    icon: Cctv,
    category: "일반행정",
    title: "자치구별 CCTV 설치 현황",
    description: "범죄 예방과 수사를 위해 구마다 설치한 CCTV가 몇 대인지 알 수 있습니다.",
    tags: ["설치 대수", "연도별 누적"],
    href: "https://data.seoul.go.kr/dataList/OA-21097/F/1/datasetView.do",
  },
  {
    icon: Siren,
    category: "안전",
    title: "5대 범죄 발생 현황",
    description: "살인·강도·강간·절도·폭력이 몇 건 일어나고 몇 건 검거됐는지 알 수 있습니다.",
    tags: ["발생 건수", "검거 건수"],
    href: "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/481.do",
  },
  {
    icon: Users,
    category: "인구·가구",
    title: "주민등록 세대와 인구",
    description: "구마다 몇 명이 사는지 알 수 있어, 구의 크기를 함께 견주어 볼 수 있습니다.",
    tags: ["인구수", "세대수"],
    href: "https://data.seoul.go.kr/bsp/wgs/dataView/data300View/109.do",
  },
];

// 화면의 그래프가 어느 해 자료인지 보여 줍니다. 백엔드 service의 year와 같아야 합니다.
const CRITERIA = [
  { name: "CCTV", year: "2025년 누적", file: "cctv.xlsx" },
  { name: "범죄", year: "2021년", file: "crime.csv" },
  { name: "인구", year: "2025년", file: "population.csv" },
];

// 분석에 쓴 공공데이터의 출처와 기준 연도입니다.
export function SeoulSources() {
  return (
    <>
      <p className="mt-1 text-sm text-muted-foreground">서울시가 공개한 자료 세 가지를 모았습니다.</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {SOURCES.map(({ icon: Icon, category, title, description, tags, href }) => (
          <li key={title} className="flex flex-col gap-2 rounded-xl border border-border p-4 text-sm">
            <Icon className="size-8 stroke-[1.5] text-primary" aria-hidden="true" />
            <p className="mt-1 text-xs text-muted-foreground">{category}</p>
            <h3 className="text-base font-semibold break-keep">{title}</h3>
            <p className="break-keep text-foreground/80">{description}</p>
            <ul className="flex flex-wrap gap-1.5 text-xs">
              {tags.map((tag) => (
                <li key={tag} className="rounded-full bg-muted px-2 py-0.5">
                  {tag}
                </li>
              ))}
            </ul>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${title} 원문 보기 (새 탭)`}
              className="mt-auto flex items-center gap-1 self-start pt-2 font-medium underline underline-offset-4 hover:text-primary"
            >
              원문 보기
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <h3 className="mt-6 font-semibold">기준 연도</h3>
      <p className="mt-1 text-sm break-keep text-muted-foreground">
        범죄 자료는 2021년까지만 있어서 CCTV·인구와 연도가 다릅니다. 함께 비교할 때 주의하세요.
      </p>
      <Table className="mt-2">
        <TableHeader>
          <TableRow>
            <TableHead>데이터</TableHead>
            <TableHead>기준</TableHead>
            <TableHead>파일</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {CRITERIA.map(({ name, year, file }) => (
            <TableRow key={file}>
              <TableCell>{name}</TableCell>
              <TableCell>{year}</TableCell>
              <TableCell>{file}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
