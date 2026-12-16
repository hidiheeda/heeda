"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { api } from "@/lib/api";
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

// 백엔드 titanic_schema.py의 TitanicPredictRequest, TitanicPredictResponse와 같아야 합니다.
type TitanicPredictRequest = { sex: Sex; age: number; pclass: number };
type TitanicPredictResponse = { survived: boolean };

const CONTROL_CLASS = "w-full";

export function TitanicPredictor() {
  const [sex, setSex] = useState<Sex>("female");
  const [age, setAge] = useState("25");
  const [pclass, setPclass] = useState<Pclass>("1");
  const [fate, setFate] = useState<Fate | null>(null);
  const [predicting, setPredicting] = useState(false);
  const [predictError, setPredictError] = useState("");
  const ageGroup = getAgeGroup(age);

  function clearResult() {
    setFate(null);
    setPredictError("");
  }

  async function predict() {
    clearResult();
    setPredicting(true);
    try {
      const { survived } = await api<TitanicPredictResponse>("/titanic/predict", {
        sex,
        age: Number(age),
        pclass: Number(pclass),
      } satisfies TitanicPredictRequest);
      setFate(survived ? "survived" : "died");
    } catch (error) {
      setPredictError(error instanceof Error ? error.message : "생존 여부를 예측하지 못했습니다.");
    } finally {
      setPredicting(false);
    }
  }

  return (
    <div className="mt-3 grid gap-x-4 gap-y-2.5 sm:grid-cols-2 sm:grid-rows-[auto_1fr]">
      <div>
        <PassengerAvatar sex={sex} ageGroup={ageGroup} pclass={pclass} fate={fate} />
      </div>
      {/* 입력을 바꾸면 결과를 지웁니다. 예측하는 동안에는 입력을 바꿀 수 없습니다. */}
      <form
        onChange={clearResult}
        onSubmit={(event) => {
          event.preventDefault();
          void predict();
        }}
        className="flex flex-col gap-2.5 text-sm sm:row-span-2"
      >
        <fieldset disabled={predicting} className="contents">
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
            {predicting ? "예측 중..." : "생존 예측하기"}
          </Button>
        </fieldset>
      </form>
      <div
        aria-live="polite"
        className="flex flex-col justify-center rounded-lg border border-border p-2.5 text-center"
      >
        <p className="text-sm text-foreground/80">예측 결과</p>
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
        {predictError && (
          <p role="alert" className="text-sm text-destructive">
            {predictError}
          </p>
        )}
      </div>
    </div>
  );
}
