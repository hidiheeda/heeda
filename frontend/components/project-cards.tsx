import Image from "next/image";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EPUB_URL } from "@/lib/epub-url";
import mascotFront from "@/assets/mascot-front.svg";
import mascotFrontDark from "@/assets/mascot-front-dark.svg";
import cctv from "@/assets/projects/cctv.svg";
import cctvDark from "@/assets/projects/cctv-dark.svg";
import epub from "@/assets/projects/epub.svg";
import epubDark from "@/assets/projects/epub-dark.svg";
import saju from "@/assets/projects/saju.svg";
import sajuDark from "@/assets/projects/saju-dark.svg";
import titanic from "@/assets/projects/titanic.svg";
import titanicDark from "@/assets/projects/titanic-dark.svg";

type Project = {
  category: string;
  title: string;
  description: string;
  tags: string[];
  // 비어 있으면 아직 화면이 없는 프로젝트라서 "준비 중"으로 표시합니다.
  href: string;
  image: StaticImageData;
  imageDark: StaticImageData;
};

const PROJECTS: Project[] = [
  {
    category: "사주 풀이",
    title: "희다가 봐주는 내 사주",
    description: "태어난 날과 시간으로 네 기둥, 여덟 글자를 살펴봅니다.",
    tags: ["생년월일시", "사주팔자"],
    href: "/saju",
    image: saju,
    imageDark: sajuDark,
  },
  {
    category: "머신러닝",
    title: "타이타닉 생존자 예측",
    description: "승객 데이터를 다듬고, 모델을 비교하며 생존을 예측해 봅니다.",
    tags: ["승객 데이터", "모델 비교"],
    href: "/titanic",
    image: titanic,
    imageDark: titanicDark,
  },
  {
    category: "데이터 분석",
    title: "서울시 CCTV 분석",
    description: "자치구별 CCTV와 범죄 현황을 함께 살펴봅니다.",
    tags: ["공공데이터", "자치구"],
    href: "/seoul",
    image: cctv,
    imageDark: cctvDark,
  },
  {
    category: "전자책",
    title: "이펍 만들기",
    description: "원고를 쓰고 다듬어 나만의 전자책으로 만듭니다.",
    tags: ["원고 편집", "EPUB"],
    href: EPUB_URL,
    image: epub,
    imageDark: epubDark,
  },
];

// 메인 페이지에서 각 프로젝트로 가는 배너입니다. 카드 전체를 누를 수 있습니다.
export function ProjectCards() {
  return (
    <section aria-labelledby="projects-title" className="flex flex-col gap-6 py-6">
      <header className="flex items-center justify-center gap-3 sm:gap-5">
        <Image src={mascotFront} alt="" className="aspect-4/3 w-24 object-cover object-[50%_73%] sm:w-36 dark:hidden" />
        <Image src={mascotFrontDark} alt="" className="hidden aspect-4/3 w-24 object-cover object-[50%_73%] sm:w-36 dark:block" />
        <div className="flex flex-col gap-1.5">
          <h1 id="projects-title" className="text-2xl font-bold tracking-tight sm:text-4xl">
            희다랑 함께해요
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">궁금한 카드를 골라 보세요.</p>
        </div>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROJECTS.map(({ category, title, description, tags, href, image, imageDark }) => (
          <li key={title}>
            <Card className="relative h-full transition-shadow has-[a:hover]:shadow-md has-[a:hover]:ring-foreground/25 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring">
              <Image src={image} alt="" className="aspect-3/2 w-full dark:hidden" />
              <Image src={imageDark} alt="" className="hidden aspect-3/2 w-full dark:block" />
              <CardHeader>
                <CardDescription className="text-xs">{category}</CardDescription>
                <CardTitle>
                  <h2 className="font-bold">{title}</h2>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                <p className="break-keep text-foreground/80">{description}</p>
                <ul className="flex flex-wrap gap-1.5 text-xs">
                  {tags.map((tag) => (
                    <li key={tag} className="rounded-full bg-muted px-2 py-0.5">
                      {tag}
                    </li>
                  ))}
                </ul>
                {href ? (
                  <Link
                    href={href}
                    aria-label={`${title} 보러 가기`}
                    className="mt-auto flex items-center gap-1 pt-1 font-medium text-primary outline-none after:absolute after:inset-0"
                  >
                    보러 가기
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                ) : (
                  <p className="mt-auto pt-1 text-muted-foreground">준비 중</p>
                )}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
