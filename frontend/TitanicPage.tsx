import { useEffect, useState } from "react";
import { Ship } from "lucide-react";
import titanicHero from "./assets/titanic-hero.png";
import {
  PassengerAvatar,
  type AgeGroup,
  type Fate,
  type Pclass,
  type Sex,
} from "./components/passenger-avatar";

const STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];

type Stat = { label: string; value: number | string };
type TitanicData = {
  count: number;
  test_count: number;
  survivor_count: number;
  survival_rate: number;
};

// 아래 값은 더미입니다. 백엔드 연동 시 API 응답으로 교체합니다.
const MODELS = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

function getAgeGroup(age: string): AgeGroup {
  if (age === "") return "청년";
  if (Number(age) < 16) return "어린이";
  return Number(age) < 40 ? "청년" : "중노년";
}

// 모델이 아닌 예시 규칙: 1·2등석의 여성과 어린이만 생존으로 표시합니다.
function getExampleFate(sex: Sex, ageGroup: AgeGroup, pclass: Pclass): Fate {
  return pclass !== "3" && (sex === "female" || ageGroup === "어린이") ? "생존" : "사망";
}

const PANEL_CLASS = "rounded-xl border border-border p-4";
const CONTROL_CLASS =
  "h-11 w-full rounded-lg border border-border bg-background px-2.5 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

export default function TitanicPage() {
  const [sex, setSex] = useState<Sex>("female");
  const [age, setAge] = useState("25");
  const [pclass, setPclass] = useState<Pclass>("1");
  const [fate, setFate] = useState<Fate | null>(null);
  const [stats, setStats] = useState<Stat[]>([]);
  const [statsFailed, setStatsFailed] = useState(false);
  const ageGroup = getAgeGroup(age);

  useEffect(() => {
    async function loadStats() {
      try {
        const response = await fetch("/api/titanic");
        if (!response.ok) throw new Error();
        const data: TitanicData = await response.json();
        setStats([
          { label: "학습 데이터", value: data.count },
          { label: "테스트 데이터", value: data.test_count },
          { label: "학습 데이터 생존자", value: data.survivor_count },
          { label: "학습 데이터 생존율", value: `${data.survival_rate}%` },
        ]);
      } catch {
        setStatsFailed(true);
      }
    }
    void loadStats();
  }, []);

  return (
    <main
      aria-label="타이타닉 페이지"
      className="flex-1 bg-background text-foreground"
    >
      <div className="flex flex-col gap-4">
        {/* F.G.O. Stuart, 1912, 퍼블릭 도메인 사진에서 배만 오려 240x105 픽셀로 편집(배경 투명): commons.wikimedia.org/wiki/File:RMS_Titanic_3.jpg */}
        <img
          src={titanicHero}
          alt="픽셀 아트로 편집한 타이타닉호 사진"
          width={240}
          height={105}
          className="h-auto w-full [image-rendering:pixelated]"
        />
        <section
          aria-labelledby="titanic-title"
          className="rounded-2xl border border-border p-4"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <Ship className="size-6 shrink-0 stroke-[1.5] text-foreground/80" aria-hidden="true" />
              <div>
                <h1 id="titanic-title" className="text-lg font-bold break-keep sm:text-xl">
                  타이타닉 생존자 예측
                </h1>
                <p className="text-xs text-foreground/80 sm:text-sm">
                  Titanic · Machine Learning Project
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs">
              실습 프로젝트 01
            </span>
          </header>

          <ol className="grid grid-cols-2 gap-2 py-4 text-sm sm:flex sm:justify-between">
            {STEPS.map((step, index) => (
              <li
                key={step}
                aria-current={index === 0 ? "step" : undefined}
                className={index === 0 ? "font-semibold" : "text-foreground/75"}
              >
                {index + 1}. {step}
              </li>
            ))}
          </ol>

          {statsFailed && (
            <p role="alert" className="text-sm text-destructive">
              데이터를 불러오지 못했습니다.
            </p>
          )}
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col justify-between gap-1 rounded-xl border border-border p-3"
              >
                <dt className="text-sm break-keep text-foreground/80">{stat.label}</dt>
                <dd className="text-lg font-bold">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_2fr]">
            <section aria-labelledby="titanic-models" className={PANEL_CLASS}>
              <h2 id="titanic-models" className="font-semibold">
                알고리즘 성능 비교
              </h2>
              <p className="mt-1 text-sm text-foreground/80">정확도 · 예시 데이터</p>
              <ul className="mt-3 flex flex-col gap-4 text-sm">
                {MODELS.map((model) => (
                  <li key={model.name}>
                    <div className="flex justify-between">
                      <span>{model.name}</span>
                      <span>{model.accuracy}%</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-muted" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-slate-500"
                        style={{ width: `${model.accuracy}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="titanic-predict" className={PANEL_CLASS}>
              <h2 id="titanic-predict" className="font-semibold">
                나의 생존 가능성 예측
              </h2>
              <p className="mt-1 text-sm text-foreground/80">
                내가 타이타닉에 탑승했다면?
              </p>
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
                    <select
                      name="sex"
                      value={sex}
                      onChange={(event) => setSex(event.target.value as Sex)}
                      className={CONTROL_CLASS}
                    >
                      <option value="female">여성</option>
                      <option value="male">남성</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    나이
                    <input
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
                    <select
                      name="pclass"
                      value={pclass}
                      onChange={(event) => setPclass(event.target.value as Pclass)}
                      className={CONTROL_CLASS}
                    >
                      <option value="1">1등석</option>
                      <option value="2">2등석</option>
                      <option value="3">3등석</option>
                    </select>
                  </label>
                  <button
                    type="submit"
                    className="mt-auto h-11 cursor-pointer rounded-lg bg-slate-700 text-base font-medium text-white transition-colors hover:bg-slate-600"
                  >
                    생존 예측하기
                  </button>
                </form>
                <div
                  aria-live="polite"
                  className="flex flex-col justify-center rounded-lg border border-border p-2.5 text-center"
                >
                  <p className="text-sm text-foreground/80">예측 결과 예시</p>
                  <p
                    className={`text-2xl font-bold ${
                      fate === "생존"
                        ? "text-green-600 dark:text-green-500"
                        : fate === "사망"
                          ? "text-red-600 dark:text-red-400"
                          : "text-foreground/50"
                    }`}
                  >
                    {fate ?? "?"}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
