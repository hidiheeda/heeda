import { Chat } from "@/components/chat";
import { FriendChat } from "@/components/friend-chat";
import { ProjectCards } from "@/components/project-cards";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-4 min-h-0">
      <ProjectCards />

      <div className="grid flex-1 min-h-[380px] gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          aria-label="메인 영역"
          className="flex min-h-0 flex-col p-4"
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
