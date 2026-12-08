import { useState } from "react";
import { Home, Search, User } from "lucide-react";
import titanicIcon from "@/assets/titanic-icon.png";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

type NavBarProps = {
  loggedIn: boolean;
  onGoHome: () => void;
  onGoTitanic: () => void;
  onGoAdmin: () => void;
  onGoLogin: () => void;
  onLogout: () => void;
};

export function NavBar({
  loggedIn,
  onGoHome,
  onGoTitanic,
  onGoAdmin,
  onGoLogin,
  onLogout,
}: NavBarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    // 고정된 바가 차지하던 자리를 같은 높이로 비워 둡니다.
    <div className="h-[106px] shrink-0">
      <header className="fixed inset-x-0 top-0 z-30 h-[106px] bg-background">
        <nav
          aria-label="주요 메뉴"
          className="mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-3 max-[359px]:px-3 sm:pl-6 sm:pr-20 xl:pr-6"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
              <button
                type="button"
                aria-label="홈"
                onClick={onGoHome}
                className="rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
              >
                <Home className="size-6 stroke-[1.75]" />
              </button>
              <span className="text-sm font-medium max-[359px]:hidden">희다</span>
              <button
                type="button"
                aria-label="타이타닉"
                onClick={onGoTitanic}
                className="flex items-center gap-1 rounded-md p-1 hover:bg-muted transition-colors cursor-pointer"
              >
                <img
                  src={titanicIcon}
                  alt=""
                  className="size-6 object-contain dark:invert"
                />
                <span className="text-xs font-medium sm:text-sm">타이타닉</span>
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
              <button
                type="button"
                aria-label="관리자 홈 또는 로그인"
                onClick={loggedIn ? onGoAdmin : onGoLogin}
                className="rounded-md p-1 hover:bg-muted transition-colors cursor-pointer"
              >
                <User className="size-6 stroke-[1.75]" />
              </button>
              {loggedIn ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onLogout}
                >
                  로그아웃
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onGoLogin}
                >
                  로그인
                </Button>
              )}
              <ThemeToggle />
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-md items-center gap-2 rounded-full border border-foreground/70 bg-background px-2.5 sm:px-3.5 py-1.5">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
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
