import Image from "next/image";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import saju from "@/assets/heeda/persona/saju/saju.svg";
import sajuDark from "@/assets/heeda/persona/saju/saju-dark.svg";
import personality from "@/assets/heeda/persona/personality/personality.svg";
import personalityDark from "@/assets/heeda/persona/personality/personality-dark.svg";
import tarot from "@/assets/heeda/persona/tarot/tarot.svg";
import tarotDark from "@/assets/heeda/persona/tarot/tarot-dark.svg";
import compatibility from "@/assets/heeda/persona/compatibility/compatibility.svg";
import compatibilityDark from "@/assets/heeda/persona/compatibility/compatibility-dark.svg";
import dream from "@/assets/heeda/persona/dream/dream.svg";
import dreamDark from "@/assets/heeda/persona/dream/dream-dark.svg";
import numerology from "@/assets/heeda/persona/numerology/numerology.svg";
import numerologyDark from "@/assets/heeda/persona/numerology/numerology-dark.svg";
import zodiac from "@/assets/heeda/persona/zodiac/zodiac.svg";
import zodiacDark from "@/assets/heeda/persona/zodiac/zodiac-dark.svg";
import career from "@/assets/heeda/persona/career/career.svg";
import careerDark from "@/assets/heeda/persona/career/career-dark.svg";
import selfDiscovery from "@/assets/heeda/persona/self-discovery/self-discovery.svg";
import selfDiscoveryDark from "@/assets/heeda/persona/self-discovery/self-discovery-dark.svg";

type Persona = {
  title: string;
  description: string;
  // 비어 있으면 아직 화면이 없는 서비스라서 "준비 중"으로 표시합니다.
  href: string;
  image: StaticImageData;
  imageDark: StaticImageData;
};

const PERSONAS: Persona[] = [
  { title: "사주팔자", description: "희다가 생년월일시로 네 기둥, 여덟 글자를 풀어 줘요.", href: "/saju", image: saju, imageDark: sajuDark },
  { title: "성격 유형 검사", description: "희디와 설문에 답하며 내 성격 유형을 알아봐요.", href: "", image: personality, imageDark: personalityDark },
  { title: "AI 타로", description: "카드를 뽑으면 희다가 그림 속 상징을 읽어 줘요.", href: "", image: tarot, imageDark: tarotDark },
  { title: "AI 궁합", description: "두 사람의 유형을 맞대 보고 관계를 살펴봐요.", href: "", image: compatibility, imageDark: compatibilityDark },
  { title: "꿈 해몽", description: "간밤의 꿈을 이야기하면 희다가 풀어 줘요.", href: "", image: dream, imageDark: dreamDark },
  { title: "수비학", description: "생년월일을 더해 나만의 숫자를 계산해요.", href: "", image: numerology, imageDark: numerologyDark },
  { title: "별자리 운세", description: "생일로 서양 별자리를 찾고 운세를 읽어요.", href: "", image: zodiac, imageDark: zodiacDark },
  { title: "직업 유형 검사", description: "흥미와 관심사로 어울리는 일을 찾아봐요.", href: "", image: career, imageDark: careerDark },
  { title: "AI 성격 탐색", description: "희다의 질문에 답하며 나를 들여다봐요.", href: "", image: selfDiscovery, imageDark: selfDiscoveryDark },
];

export default function PersonaPage() {
  return (
    <main aria-labelledby="persona-title" className="flex flex-1 flex-col gap-6 py-6 text-foreground">
      <header className="flex flex-col gap-1.5">
        <h1 id="persona-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          페르소나
        </h1>
        <p className="text-sm break-keep text-muted-foreground sm:text-base">
          희다, 희디와 함께하는 자기 탐색. 사주팔자부터 시작해 보세요.
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PERSONAS.map(({ title, description, href, image, imageDark }) => (
          <li key={title}>
            <Card className="relative h-full transition-shadow has-[a:hover]:shadow-md has-[a:hover]:ring-foreground/25 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring">
              <Image src={image} alt="" className="aspect-3/2 w-full dark:hidden" />
              <Image src={imageDark} alt="" className="hidden aspect-3/2 w-full dark:block" />
              <CardHeader className="flex items-center justify-between gap-2">
                <CardTitle>
                  <h2 className="font-bold">{title}</h2>
                </CardTitle>
                {href ? (
                  <Link
                    href={href}
                    aria-label={`${title} 시작하기`}
                    className="flex shrink-0 items-center gap-0.5 rounded-full bg-foreground px-2.5 py-1 text-xs font-semibold text-background outline-none after:absolute after:inset-0 hover:bg-foreground/85"
                  >
                    시작하기
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                    준비 중
                  </span>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-sm break-keep text-foreground/80">{description}</p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  );
}
