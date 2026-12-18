import Image from "next/image";
import heeda from "@/assets/heeda/heeda.webp";

// 메인 페이지 맨 위에 보이는 에이전트 희다 소개입니다.
export function HeedaIntro() {
  return (
    <section
      aria-labelledby="heeda-title"
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-card sm:flex-row sm:items-center"
    >
      <Image
        src={heeda}
        alt="어깨에 뱁새 희디를 올린 긴 머리의 희다"
        priority
        className="aspect-4/3 w-full object-cover object-top sm:aspect-square sm:w-56"
      />
      <div className="flex flex-col gap-1.5 p-5 sm:p-8">
        <p className="text-xs text-muted-foreground">에이전트</p>
        <h1 id="heeda-title" className="text-2xl font-bold tracking-tight sm:text-4xl">
          희다
        </h1>
        <p className="text-sm break-keep text-foreground/80 sm:text-base">
          이 사이트의 에이전트 희다예요. 사주를 봐 주고, 데이터를 살피고, 원고를 함께 다듬어요.
          어깨 위의 뱁새는 마스코트 희디예요.
        </p>
      </div>
    </section>
  );
}
