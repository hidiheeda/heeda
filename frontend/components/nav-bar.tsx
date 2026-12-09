import { useState } from "react";
import { Home, Search, Ship, User } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { YinYangIcon } from "@/components/yin-yang-icon";

type NavBarProps = {
  loggedIn: boolean;
  onGoHome: () => void;
  onGoTitanic: () => void;
  onGoSaju: () => void;
  onGoAdmin: () => void;
  onGoLogin: () => void;
  onLogout: () => void;
};

export function NavBar({
  loggedIn,
  onGoHome,
  onGoTitanic,
  onGoSaju,
  onGoAdmin,
  onGoLogin,
  onLogout,
}: NavBarProps) {
  const [searchQuery, setSearchQuery] = useState("");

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
              <button
                type="button"
                aria-label="희다 홈"
                onClick={onGoHome}
                className="-ml-1 flex items-center gap-1 rounded-md px-1 py-1.5 sm:-ml-1.5 sm:gap-1.5 sm:px-1.5 hover:bg-muted transition-colors cursor-pointer"
              >
                <Home className="size-5 stroke-[1.75]" aria-hidden="true" />
                <span className="text-sm font-medium max-[359px]:hidden">희다</span>
              </button>
              <button
                type="button"
                aria-label="타이타닉"
                onClick={onGoTitanic}
                className="flex items-center gap-1 rounded-md px-1 py-1.5 sm:gap-1.5 sm:px-1.5 hover:bg-muted transition-colors cursor-pointer"
              >
                <Ship className="size-5 stroke-[1.75]" aria-hidden="true" />
                <span className="text-sm font-medium max-[359px]:hidden">타이타닉</span>
              </button>
              <button
                type="button"
                aria-label="사주"
                onClick={onGoSaju}
                className="flex items-center gap-1 rounded-md px-1 py-1.5 sm:gap-1.5 sm:px-1.5 hover:bg-muted transition-colors cursor-pointer"
              >
                <YinYangIcon className="size-5 stroke-[1.75]" />
                <span className="text-sm font-medium max-[359px]:hidden">사주</span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 sm:gap-2.5">
              <button
                type="button"
                aria-label="관리자 홈 또는 로그인"
                onClick={loggedIn ? onGoAdmin : onGoLogin}
                className="rounded-md px-1 py-1.5 sm:px-1.5 hover:bg-muted transition-colors cursor-pointer"
              >
                <User className="size-5 stroke-[1.75]" />
              </button>
              {loggedIn ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onLogout}
                >
                  로그아웃
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onGoLogin}
                >
                  로그인
                </Button>
              )}
              <ThemeToggle />
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-md items-center gap-2 rounded-full border border-foreground/70 bg-background px-2.5 sm:px-3.5 py-1.5">
            <Search className="size-5 shrink-0 stroke-[1.75]" aria-hidden="true" />
            <input
              type="search"
              aria-label="검색"
              placeholder="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-5 w-full min-w-0 bg-transparent text-base outline-none md:text-sm placeholder:text-muted-foreground"
            />
          </div>
        </nav>
      </header>
    </div>
  );
}
