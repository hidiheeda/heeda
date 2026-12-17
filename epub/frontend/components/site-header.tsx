"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import icon from "@/app/icon1.png";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { api, type LogoutResponse, type SessionResponse } from "@/lib/api";

export function SiteHeader() {
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);
  const [logoutFailed, setLogoutFailed] = useState(false);

  // 로그인 쿠키는 자바스크립트가 읽을 수 없어서, 페이지를 옮길 때마다 백엔드에 물어봅니다.
  useEffect(() => {
    let active = true;
    api<SessionResponse>("/session")
      .then((session) => active && setLoggedIn(session.logged_in))
      .catch(() => active && setLoggedIn(false));
    return () => {
      active = false;
    };
  }, [pathname]);

  // 편집기가 로그아웃한 상태로 다시 시작하도록 페이지를 새로 고칩니다.
  async function handleLogout() {
    try {
      await api<LogoutResponse>("/logout", {});
      window.location.reload();
    } catch {
      setLogoutFailed(true);
    }
  }

  return (
    <header className="flex h-14 items-center gap-2 px-4 sm:px-6">
      <div className="mr-auto flex items-center gap-2 text-sm font-medium">
        {/* Vercel 배포에서 이미지 최적화 경로(/_next/image)가 404라서 원본 파일을 바로 불러옵니다. */}
        <Image src={icon} alt="" unoptimized className="size-7 dark:invert" />
        이펍제작
      </div>
      {loggedIn ? (
        <Button variant="outline" onClick={handleLogout}>
          {logoutFailed ? "로그아웃 실패, 다시 시도" : "로그아웃"}
        </Button>
      ) : (
        <Link
          href="/login"
          className="flex h-8 items-center rounded-lg border border-border px-2.5 text-sm font-medium transition-colors hover:bg-muted"
        >
          로그인
        </Link>
      )}
      <ThemeToggle />
    </header>
  );
}
