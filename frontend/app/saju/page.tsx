import { SajuStatus } from "@/components/saju-status";
import { YinYangIcon } from "@/components/yin-yang-icon";

export default function SajuPage() {
  return (
    <main aria-label="사주 페이지" className="flex-1 bg-background text-foreground">
      <section aria-labelledby="saju-title" className="rounded-2xl border border-border bg-card p-4">
        <header className="flex items-center gap-2.5 border-b border-border pb-4">
          <YinYangIcon className="size-6 shrink-0 stroke-[1.5] text-foreground/80" />
          <h1 id="saju-title" className="text-lg font-bold sm:text-xl">
            사주
          </h1>
        </header>
        <div className="pt-4">
          <SajuStatus />
        </div>
      </section>
    </main>
  );
}
