"use client";

import { useEffect } from "react";
import Link from "next/link";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, type MeResponse } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";
import { useLogout } from "@/lib/use-logout";

// 로그인 상태에 따라 바뀌는 네비바 오른쪽 버튼들입니다.
export function NavAuth() {
  const loggedIn = useAuthStore((state) => state.loggedIn);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const login = useAuthStore((state) => state.login);
  const setChecked = useAuthStore((state) => state.setChecked);
  const { logoutFailed, handleLogout } = useLogout();

  // 구글에서 돌아오거나 새로고침한 뒤에도 로그인이 유지되도록 백엔드에 확인합니다.
  useEffect(() => {
    api<MeResponse>("/auth/me")
      .then((me) => {
        if (me.logged_in) login(me.email ?? "", me.is_admin);
      })
      .catch(() => {
        // 확인하지 못하면 로그인하지 않은 상태로 둡니다.
      })
      .finally(setChecked);
  }, [login, setChecked]);

  return (
    <>
      {/* 일반 사용자로 로그인하면 갈 곳이 없으므로 보이지 않습니다. */}
      {(isAdmin || !loggedIn) && (
        <Link
          href={isAdmin ? "/admin" : "/login"}
          aria-label={isAdmin ? "관리자 페이지" : "로그인"}
          title={isAdmin ? "관리자 페이지" : "로그인"}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
        >
          <User className="size-5 stroke-[1.75]" />
        </Link>
      )}
      {loggedIn && (
        <Button
          variant="outline"
          onClick={handleLogout}
        >
          {logoutFailed ? "로그아웃 실패, 다시 시도" : "로그아웃"}
        </Button>
      )}
    </>
  );
}
