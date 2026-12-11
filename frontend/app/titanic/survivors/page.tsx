import { TitanicSchemaTable, TRAIN_COLUMNS } from "@/components/titanic-schema-table";

// 학습 데이터(train.csv) 중 생존자 목록 페이지입니다.
export default function TitanicSurvivorsPage() {
  return <TitanicSchemaTable label="타이타닉 생존자 목록 페이지" columns={TRAIN_COLUMNS} />;
}
