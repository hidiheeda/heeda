import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Home, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoginForm } from "@/components/login-form";
import { RemoteControl } from "@/components/remote-control";
import "./index.css";
import Chat from "./Chat";
import SettingPage from "./SettingPage";
import titanicIcon from "./assets/titanic-icon.png";

type View = "main" | "login" | "admin" | "titanic";

const BOOKMARK_STORAGE_KEY = "heeda_admin_bookmarked";

function readInitialBookmark(): boolean {
  try {
    return window.localStorage.getItem(BOOKMARK_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function App() {
  const [view, setView] = useState<View>("main");
  const [loggedIn, setLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [adminRefreshKey, setAdminRefreshKey] = useState(0);
  const [bookmarked, setBookmarked] = useState<boolean>(readInitialBookmark);

  async function handleLogin({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    if (loggingIn) return;
    setLoginError(null);
    setLoggingIn(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data: { ok?: boolean; email?: string; detail?: string } | null =
        await response.json().catch(() => null);

      if (!response.ok || !data?.ok) {
        setLoginError(data?.detail ?? "로그인에 실패했습니다.");
        return;
      }

      setLoggedIn(true);
      setUserEmail(data.email ?? email);
      setView("admin");
    } catch {
      setLoginError("백엔드 인증 서버에 연결할 수 없습니다.");
    } finally {
      setLoggingIn(false);
    }
  }

  function handleToggleBookmark() {
    setBookmarked((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(BOOKMARK_STORAGE_KEY, String(next));
      } catch {
        // 스토리지 접근 불가 환경에서는 메모리 상태만 유지
      }
      return next;
    });
  }

  if (view === "admin") {
    return (
      <SettingPage
        key={adminRefreshKey}
        userEmail={userEmail}
        bookmarked={bookmarked}
        onGoHome={() => setView("main")}
        onGoLogin={() => {
          setLoginError(null);
          setView("login");
        }}
        onRefresh={() => setAdminRefreshKey((prev) => prev + 1)}
        onToggleBookmark={handleToggleBookmark}
      />
    );
  }

  if (view === "titanic") {
    return <main className="min-h-dvh bg-background" aria-label="타이타닉 페이지" />;
  }

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <RemoteControl />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-6 py-4 sm:pr-20 xl:pr-6">
        <header className="flex items-center justify-between gap-4 py-1">
          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="홈"
              onClick={() => setView("main")}
              className="rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
            >
              <Home className="size-6 stroke-[1.75]" />
            </button>
            <span className="text-sm font-medium">희다</span>
            <button
              type="button"
              aria-label="타이타닉"
              onClick={() => setView("titanic")}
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
              onClick={() => {
                setLoginError(null);
                setView(loggedIn ? "admin" : "login");
              }}
              className="rounded-md p-1 hover:bg-muted transition-colors cursor-pointer"
            >
              <User className="size-6 stroke-[1.75]" />
            </button>
            {loggedIn ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoggedIn(false);
                  setUserEmail(null);
                  setView("main");
                }}
              >
                로그아웃
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoginError(null);
                  setView("login");
                }}
              >
                로그인
              </Button>
            )}
          </div>
        </header>

        {view === "login" ? (
          <main className="flex flex-1 items-center justify-center p-6 md:p-10">
            <div className="w-full max-w-sm">
              <LoginForm
                onLogin={handleLogin}
                errorMessage={loginError}
                loading={loggingIn}
              />
            </div>
          </main>
        ) : (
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
                <line
                  x1="0"
                  y1="0"
                  x2="100"
                  y2="100"
                  stroke="currentColor"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
                <line
                  x1="100"
                  y1="0"
                  x2="0"
                  y2="100"
                  stroke="currentColor"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </section>

            <div className="grid flex-1 min-h-[380px] grid-cols-1 gap-4 md:grid-cols-[2fr_1fr]">
              <section
                aria-label="메인 영역"
                className="flex min-h-0 flex-col border border-foreground/70 bg-background p-4"
              >
                {loggedIn && <Chat />}

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <h4 style={{ margin: 0 }}>Quiz 01. 타이타닉호에 탄 승객은 총 몇 명인가요?</h4>

                  <button
                    type="button"
                    style={{
                      background: "transparent",
                      border: "1px solid currentColor",
                      color: "inherit",
                      padding: "4px 8px",
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                    }}
                  >
                    정답 확인
                  </button>
                </div>

              </section>

              <aside
                aria-label="사이드 영역"
                className="min-h-[200px] border border-foreground/70 bg-background"
              />
            </div>
          </main>
        )}
      </div>

      <footer className="h-10 w-full shrink-0 border-t border-foreground/70" />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);