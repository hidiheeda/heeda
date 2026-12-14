import Link from "next/link";
import { Ship } from "lucide-react";
import { Chat } from "@/components/chat";
import { FriendChat } from "@/components/friend-chat";
import { buttonVariants } from "@/components/ui/button";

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

      <Link href="/titanic" className={buttonVariants({ variant: "outline", className: "self-start" })}>
        <Ship aria-hidden="true" />
        타이타닉 가기
      </Link>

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
