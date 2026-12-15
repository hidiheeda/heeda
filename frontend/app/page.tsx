import Link from "next/link";
import { Ship } from "lucide-react";
import { Chat } from "@/components/chat";
import { FriendChat } from "@/components/friend-chat";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-4 min-h-0">
      <section
        aria-label="배너 영역"
        className="relative h-28 sm:h-32 w-full overflow-hidden border border-foreground/70 bg-card"
      >
        <svg
          className="absolute inset-0 h-full w-full text-foreground/40"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </section>

      <Card className="max-w-sm">
        <CardHeader>
          <CardDescription>머신러닝·실습 프로젝트</CardDescription>
          <CardTitle className="flex items-center gap-2">
            <Ship className="size-5 stroke-[1.75]" aria-hidden="true" />
            타이타닉 생존자 예측
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <p className="text-foreground/80">
            승객 데이터를 진단·전처리하고, 모델 정확도를 비교하며 생존을 예측해 봅니다.
          </p>
          <ul className="flex flex-wrap gap-2 text-xs">
            {["승객 데이터", "피처 작업", "모델 비교", "생존 예측"].map((tag) => (
              <li key={tag} className="rounded-full bg-muted px-2 py-0.5">
                {tag}
              </li>
            ))}
          </ul>
        </CardContent>
        <CardFooter>
          <Link href="/titanic" className={buttonVariants({ variant: "outline" })}>
            프로젝트 상세보기
          </Link>
        </CardFooter>
      </Card>

      <div className="grid flex-1 min-h-[380px] gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          aria-label="메인 영역"
          className="flex min-h-0 flex-col border border-foreground/70 bg-card p-4"
        >
          <Chat />
        </section>

        <aside
          aria-label="친구 채팅"
          className="relative min-h-[380px] border border-foreground/70 bg-card"
        >
          <FriendChat />
        </aside>
      </div>
    </main>
  );
}
