import { HeedaIntro } from "@/components/heeda-intro";
import { ProjectCards } from "@/components/project-cards";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col gap-4 min-h-0">
      <HeedaIntro />

      <ProjectCards />
    </main>
  );
}
