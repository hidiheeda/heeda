import { TitanicHeader } from "@/components/titanic-header";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// train.csv 스키마(PassengerId ~ Embarked)를 한국어로 옮긴 표 머리글입니다.
export const TRAIN_COLUMNS = [
  "승객 번호",
  "생존 여부",
  "객실 등급",
  "이름",
  "성별",
  "나이",
  "형제·배우자 수",
  "부모·자녀 수",
  "티켓 번호",
  "요금",
  "객실 번호",
  "승선 항구",
];

// test.csv에는 생존 여부(Survived) 컬럼이 없습니다.
export const TEST_COLUMNS = TRAIN_COLUMNS.filter((column) => column !== "생존 여부");

type TitanicSchemaTableProps = {
  label: string;
  columns: string[];
};

// 타이타닉 데이터 목록 페이지 공통 화면입니다. 표 본문은 백엔드 연동 전이라 비어 있습니다.
export function TitanicSchemaTable({ label, columns }: TitanicSchemaTableProps) {
  return (
    <main aria-label={label} className="flex-1 bg-background text-foreground">
      <section
        aria-labelledby="titanic-title"
        className="rounded-2xl border border-border bg-card p-4"
      >
        <TitanicHeader />
        <Table className="mt-4">
          <TableHeader>
            <TableRow>
              {columns.map((column) => (
                <TableHead key={column}>{column}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody />
        </Table>
      </section>
    </main>
  );
}
