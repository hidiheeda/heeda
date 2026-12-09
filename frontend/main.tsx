import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { LoginForm } from "@/components/login-form";
import { NavBar } from "@/components/nav-bar";
import { RemoteControl } from "@/components/remote-control";
import "./index.css";
import Chat from "./Chat";
import SettingPage from "./SettingPage";
import SajuPage from "./SajuPage";
import TitanicPage from "./TitanicPage";

type View = "main" | "login" | "admin" | "titanic" | "saju";

// 화면마다 주소를 붙여 새로고침·뒤로 가기·링크 공유가 되게 합니다.
const PATHS: Record<View, string> = {
  main: "/",
  login: "/login",
  admin: "/admin",
  titanic: "/titanic",
  saju: "/saju",
};

function viewFromPath(pathname: string): View {
  const view = (Object.keys(PATHS) as View[]).find(
    (key) => PATHS[key] === pathname,
  );
  return view ?? "main";
}

const BOOKMARK_STORAGE_KEY = "heeda_admin_bookmarked";

function readInitialBookmark(): boolean {
  try {
    return window.localStorage.getItem(BOOKMARK_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function App() {
  const [currentView, setCurrentView] = useState<View>(() =>
    viewFromPath(window.location.pathname),
  );
  const [loggedIn, setLoggedIn] = useState(false);
  // 로그인 상태는 새로고침하면 사라지므로, 로그인 전에는 관리자 화면 대신 로그인 화면을 보여 줍니다.
  const view: View = currentView === "admin" && !loggedIn ? "login" : currentView;

  function setView(next: View) {
    if (window.location.pathname !== PATHS[next]) {
      window.history.pushState(null, "", PATHS[next]);
    }
    setCurrentView(next);
  }

  useEffect(() => {
    // 없는 주소로 들어오면 홈 주소로 바꿉니다.
    const path = PATHS[viewFromPath(window.location.pathname)];
    if (window.location.pathname !== path) {
      window.history.replaceState(null, "", path);
    }
    const handlePopState = () =>
      setCurrentView(viewFromPath(window.location.pathname));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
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

  function goLogin() {
    setLoginError(null);
    setView("login");
  }

  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <RemoteControl />
      <NavBar
        loggedIn={loggedIn}
        onGoHome={() => setView("main")}
        onGoTitanic={() => setView("titanic")}
        onGoSaju={() => setView("saju")}
        onGoAdmin={() => setView("admin")}
        onGoLogin={goLogin}
        onLogout={() => {
          setLoggedIn(false);
          setUserEmail(null);
          setView("main");
        }}
      />

      <div className="page-container flex flex-1 flex-col pb-8 sm:pb-4">
        {view === "admin" && (
          <SettingPage
            key={adminRefreshKey}
            userEmail={userEmail}
            bookmarked={bookmarked}
            onGoHome={() => setView("main")}
            onGoLogin={goLogin}
            onRefresh={() => setAdminRefreshKey((prev) => prev + 1)}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {view === "titanic" && <TitanicPage />}

        {view === "saju" && <SajuPage />}

        {view === "login" && (
          <main className="flex flex-1 items-center justify-center">
            <div className="w-full max-w-md">
              <LoginForm
                onLogin={handleLogin}
                errorMessage={loginError}
                loading={loggingIn}
              />
            </div>
          </main>
        )}

        {view === "main" && (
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

            <div className="grid flex-1 min-h-[380px] grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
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