import Link from "next/link";
import { Home, Search, Ship } from "lucide-react";
import { NavAuth } from "@/components/nav-auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { YinYangIcon } from "@/components/yin-yang-icon";

const NAV_LINK_CLASS =
  "flex items-center gap-1 rounded-md px-1 py-1.5 sm:gap-1.5 sm:px-1.5 hover:bg-muted transition-colors";

export function NavBar() {
  return (
    // 고정된 바가 차지하던 자리를 같은 높이로 비워 둡니다.
    <div className="h-[102px] shrink-0">
      <header className="fixed inset-x-0 top-0 z-30 h-[102px] bg-background">
        <nav
          aria-label="주요 메뉴"
          className="page-container flex flex-col gap-2 pt-3 text-foreground/80"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex shrink-0 items-center gap-0.5 sm:gap-2.5">
              <Link href="/" aria-label="희다 홈" className={`-ml-1 sm:-ml-1.5 ${NAV_LINK_CLASS}`}>
                <Home className="size-5 stroke-[1.75]" aria-hidden="true" />
                <span className="text-sm font-medium max-[359px]:hidden">희다</span>
              </Link>
              <Link href="/titanic" aria-label="타이타닉" className={NAV_LINK_CLASS}>
                <Ship className="size-5 stroke-[1.75]" aria-hidden="true" />
                <span className="text-sm font-medium max-[359px]:hidden">타이타닉</span>
              </Link>
              <Link href="/saju" aria-label="사주" className={NAV_LINK_CLASS}>
                <YinYangIcon className="size-5 stroke-[1.75]" />
                <span className="text-sm font-medium max-[359px]:hidden">사주</span>
              </Link>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-2.5">
              <NavAuth />
              <ThemeToggle />
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-md items-center gap-2 rounded-full border border-foreground/70 bg-card px-2.5 sm:px-3.5 py-1.5">
            <Search className="size-5 shrink-0 stroke-[1.75]" aria-hidden="true" />
            <input
              type="search"
              name="search"
              aria-label="검색"
              placeholder="search"
              className="h-5 w-full min-w-0 bg-transparent text-base outline-none md:text-sm placeholder:text-muted-foreground"
            />
          </div>
        </nav>
      </header>
    </div>
  );
}
