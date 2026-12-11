import { TitanicSchemaTable, TRAIN_COLUMNS } from "@/components/titanic-schema-table";

// 학습 데이터(train.csv) 승객 목록 페이지입니다.
export default function TitanicPassengersPage() {
  return <TitanicSchemaTable label="타이타닉 승객 목록 페이지" columns={TRAIN_COLUMNS} />;
}
