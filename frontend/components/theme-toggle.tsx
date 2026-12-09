"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

// 저장된 테마는 화면이 그려지기 전에 layout.tsx의 스크립트가 <html>에 먼저 적용합니다.
// 이 컴포넌트는 <html>의 dark 클래스를 그대로 읽어 아이콘을 맞춥니다.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const label = dark ? "라이트모드로 전환" : "다크모드로 전환";

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("heeda_theme", next ? "dark" : "light");
    } catch {
      // 스토리지 접근 불가 환경에서는 현재 화면에만 적용
    }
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
        <Sun className="size-5 stroke-[1.75]" aria-hidden="true" />
      ) : (
        <Moon className="size-5 stroke-[1.75]" aria-hidden="true" />
      )}
    </button>
  );
}
