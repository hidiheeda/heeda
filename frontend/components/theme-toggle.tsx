import { useState } from "react";
import { Moon, Sun } from "lucide-react";

// 저장된 테마는 화면이 그려지기 전에 index.html의 스크립트가 먼저 적용합니다.
export function ThemeToggle() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains("dark"),
  );
  const label = dark ? "라이트모드로 전환" : "다크모드로 전환";

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("heeda_theme", next ? "dark" : "light");
    } catch {
      // 스토리지 접근 불가 환경에서는 현재 화면에만 적용
    }
    setDark(next);
  }

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
      className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
    >
      {dark ? (
        <Sun className="size-4 stroke-[1.75]" aria-hidden="true" />
      ) : (
        <Moon className="size-4 stroke-[1.75]" aria-hidden="true" />
      )}
    </button>
  );
}
