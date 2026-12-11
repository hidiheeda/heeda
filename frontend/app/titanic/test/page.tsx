import { TEST_COLUMNS, TitanicSchemaTable } from "@/components/titanic-schema-table";

// 테스트 데이터(test.csv) 승객 목록 페이지입니다.
export default function TitanicTestPage() {
  return <TitanicSchemaTable label="타이타닉 테스트 데이터 페이지" columns={TEST_COLUMNS} />;
}
