import { useState } from "react";
import { Home, Search, User } from "lucide-react";
import titanicIcon from "@/assets/titanic-icon.png";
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
    <header className="sticky top-0 z-30 bg-background">
      <nav
        aria-label="주요 메뉴"
        className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-6 py-5 sm:gap-4 sm:pr-20 xl:pr-6"
      >
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            aria-label="홈"
            onClick={onGoHome}
            className="rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
          >
            <Home className="size-6 stroke-[1.75]" />
          </button>
          <span className="text-sm font-medium">희다</span>
          <button
            type="button"
            aria-label="타이타닉"
            onClick={onGoTitanic}
            className="flex flex-col items-center leading-none rounded-md p-1 hover:bg-muted transition-colors cursor-pointer"
          >
            <img
              src={titanicIcon}
              alt="타이타닉"
              className="size-6 object-contain"
            />
            <span className="mt-0.5 text-[11px] font-medium">타이타닉</span>
          </button>
        </div>

        <div className="flex flex-1 max-w-md items-center gap-2 rounded-full border border-foreground/70 bg-background px-3.5 py-1.5">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            aria-label="검색"
            placeholder="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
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
        </div>
      </nav>
    </header>
  );
}
