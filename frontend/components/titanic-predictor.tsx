"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import {
  FATE_LABEL,
  PassengerAvatar,
  type AgeGroup,
  type Fate,
  type Pclass,
  type Sex,
} from "@/components/passenger-avatar";

function getAgeGroup(age: string): AgeGroup {
  if (age === "") return "adult";
  if (Number(age) < 16) return "child";
  return Number(age) < 40 ? "adult" : "senior";
}

// 모델이 아닌 예시 규칙: 1·2등석의 여성과 어린이만 생존으로 표시합니다.
function getExampleFate(sex: Sex, ageGroup: AgeGroup, pclass: Pclass): Fate {
  return pclass !== "3" && (sex === "female" || ageGroup === "child") ? "survived" : "died";
}

const CONTROL_CLASS = "w-full";

export function TitanicPredictor() {
  const [sex, setSex] = useState<Sex>("female");
  const [age, setAge] = useState("25");
  const [pclass, setPclass] = useState<Pclass>("1");
  const [fate, setFate] = useState<Fate | null>(null);
  const ageGroup = getAgeGroup(age);

  return (
    <div className="mt-3 grid gap-x-4 gap-y-2.5 sm:grid-cols-2 sm:grid-rows-[auto_1fr]">
      <div>
        <PassengerAvatar sex={sex} ageGroup={ageGroup} pclass={pclass} fate={fate} />
      </div>
      {/* 백엔드 연동 전이라 예시 규칙으로 결과를 정합니다. 입력을 바꾸면 결과를 지웁니다. */}
      <form
        onChange={() => setFate(null)}
        onSubmit={(event) => {
          event.preventDefault();
          setFate(getExampleFate(sex, ageGroup, pclass));
        }}
        className="flex flex-col gap-2.5 text-sm sm:row-span-2"
      >
        <label className="flex flex-col gap-1.5">
          성별
          <NativeSelect
            name="sex"
            value={sex}
            onChange={(event) => setSex(event.target.value as Sex)}
            className={CONTROL_CLASS}
          >
            <NativeSelectOption value="female">여성</NativeSelectOption>
            <NativeSelectOption value="male">남성</NativeSelectOption>
          </NativeSelect>
        </label>
        <label className="flex flex-col gap-1.5">
          나이
          <Input
            name="age"
            type="number"
            min={0}
            max={100}
            value={age}
            onChange={(event) => setAge(event.target.value)}
            required
            className={CONTROL_CLASS}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          객실 등급
          <NativeSelect
            name="pclass"
            value={pclass}
            onChange={(event) => setPclass(event.target.value as Pclass)}
            className={CONTROL_CLASS}
          >
            <NativeSelectOption value="1">1등석</NativeSelectOption>
            <NativeSelectOption value="2">2등석</NativeSelectOption>
            <NativeSelectOption value="3">3등석</NativeSelectOption>
          </NativeSelect>
        </label>
        <Button
          type="submit"
          className="mt-auto h-11 text-base"
        >
          생존 예측하기
        </Button>
      </form>
      <div
        aria-live="polite"
        className="flex flex-col justify-center rounded-lg border border-border p-2.5 text-center"
      >
        <p className="text-sm text-foreground/80">예측 결과 예시</p>
        <p
          className={`text-2xl font-bold ${
            fate === "survived"
              ? "text-green-600 dark:text-green-500"
              : fate === "died"
                ? "text-red-600 dark:text-red-400"
                : "text-foreground/50"
          }`}
        >
          {fate ? FATE_LABEL[fate] : "?"}
        </p>
      </div>
    </div>
  );
}
