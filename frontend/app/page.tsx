import { Chat } from "@/components/chat";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-4 min-h-0">
      <section
        aria-label="배너 영역"
        className="relative h-28 sm:h-32 w-full overflow-hidden border border-foreground/70 bg-background"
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

      <div className="grid flex-1 min-h-[380px] grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
        <section
          aria-label="메인 영역"
          className="flex min-h-0 flex-col border border-foreground/70 bg-background p-4"
        >
          <Chat />
        </section>

        <aside
          aria-label="사이드 영역"
          className="min-h-[200px] border border-foreground/70 bg-background"
        />
      </div>
    </main>
  );
}
