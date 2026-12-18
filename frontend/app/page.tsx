import { Chat } from "@/components/chat";
import { HeedaIntro } from "@/components/heeda-intro";
import { ProjectCards } from "@/components/project-cards";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-4 min-h-0">
      <HeedaIntro />

      <ProjectCards />

      <section aria-label="메인 영역" className="flex min-h-[380px] flex-1 flex-col p-4">
        <Chat />
      </section>
    </main>
  );
}
