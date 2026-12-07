import { useState } from "react";
import { createRoot } from "react-dom/client";
import { Home, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoginForm } from "@/components/login-form";
import "./index.css";
import Chat from "./Chat";

type View = "main" | "login";

function App() {
  const [view, setView] = useState<View>("main");
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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
      const response = await fetch("http://127.0.0.1:8080/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data: { ok?: boolean; detail?: string } | null = await response
        .json()
        .catch(() => null);

      if (!response.ok || !data?.ok) {
        setLoginError(data?.detail ?? "로그인에 실패했습니다.");
        return;
      }

      setLoggedIn(true);
      setView("main");
    } catch {
      setLoginError("백엔드 인증 서버에 연결할 수 없습니다.");
    } finally {
      setLoggingIn(false);
    }
  }

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-6 py-4">
        <header className="flex items-center justify-between gap-4 py-1">
          <button
            type="button"
            aria-label="홈"
            onClick={() => setView("main")}
            className="shrink-0 rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
          > 
            <Home className="size-6 stroke-[1.75]" />
          </button> 희다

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
            <User className="size-6 stroke-[1.75]" aria-hidden="true" />
            {loggedIn ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoggedIn(false);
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