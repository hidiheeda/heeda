import { Ship } from "lucide-react";
import titanicHero from "./assets/titanic-hero.jpg";

const STEPS = ["데이터 탐색", "전처리", "모델 학습", "생존 예측"];

// 아래 값은 모두 더미입니다. 백엔드 연동 시 API 응답으로 교체합니다.
const STATS = [
  { label: "학습 데이터", value: "891명" },
  { label: "테스트 데이터", value: "418명" },
  { label: "학습 데이터 생존자", value: "342명" },
  { label: "학습 데이터 생존율", value: "38.4%" },
];

const MODELS = [
  { name: "Logistic Regression", accuracy: 79 },
  { name: "Decision Tree", accuracy: 77 },
  { name: "Random Forest", accuracy: 82 },
  { name: "KNN", accuracy: 75 },
];

const EXAMPLE_RESULT = "생존";

const PANEL_CLASS = "rounded-xl border border-border p-4";
const CONTROL_CLASS =
  "h-11 w-full rounded-lg border border-border bg-background px-2.5 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm";

export default function TitanicPage() {
  return (
    <main
      aria-label="타이타닉 페이지"
      className="dark flex-1 bg-background text-foreground scheme-dark"
    >
      <section aria-label="타이타닉 히어로" className="relative overflow-hidden bg-black">
        <img
          src={titanicHero}
          alt=""
          className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl"
        />
        <img
          src={titanicHero}
          alt="영화 타이타닉 포스터"
          width={800}
          height={840}
          className="relative mx-auto h-auto w-full sm:h-[min(75dvh,840px)] sm:w-auto"
        />
      </section>

      <div className="mx-auto w-full max-w-3xl px-4 pt-8 pb-24 sm:px-6 sm:pr-20 sm:pb-12 lg:pr-6">
        <section
          aria-labelledby="titanic-title"
          className="rounded-2xl border border-border p-3 sm:p-5"
        >
          <header className="flex items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <Ship className="size-7 shrink-0 stroke-[1.75]" aria-hidden="true" />
              <div>
                <h1 id="titanic-title" className="text-lg font-bold sm:text-xl">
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

          <ol className="grid grid-cols-2 gap-2 py-5 text-sm sm:flex sm:justify-between">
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

          <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col justify-between gap-1 rounded-xl border border-border p-2.5"
              >
                <dt className="text-sm break-keep text-foreground/80">{stat.label}</dt>
                <dd className="text-lg font-bold">{stat.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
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
              {/* 백엔드 연동 전이라 제출해도 예시 결과가 바뀌지 않습니다. */}
              <form
                onSubmit={(event) => event.preventDefault()}
                className="mt-3 flex flex-col gap-2.5 text-sm"
              >
                <label className="flex flex-col gap-1.5">
                  성별
                  <select name="sex" defaultValue="female" className={CONTROL_CLASS}>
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
                    defaultValue={25}
                    required
                    className={CONTROL_CLASS}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  객실 등급
                  <select name="pclass" defaultValue="1" className={CONTROL_CLASS}>
                    <option value="1">1등석</option>
                    <option value="2">2등석</option>
                    <option value="3">3등석</option>
                  </select>
                </label>
                <button
                  type="submit"
                  className="h-11 cursor-pointer rounded-lg bg-slate-700 text-base font-medium text-white transition-colors hover:bg-slate-600"
                >
                  생존 예측하기
                </button>
              </form>
              <div className="mt-2.5 rounded-lg border border-border p-2.5 text-center">
                <p className="text-sm text-foreground/80">예측 결과 예시</p>
                <p className="text-2xl font-bold text-green-500">{EXAMPLE_RESULT}</p>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
