"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores";
import { api, type LogoutResponse } from "@/lib/api";

// 로그인 상태에 따라 바뀌는 네비바 오른쪽 버튼들입니다.
export function NavAuth() {
  const router = useRouter();
  const loggedIn = useAuthStore((state) => state.loggedIn);
  const logout = useAuthStore((state) => state.logout);
  const [logoutFailed, setLogoutFailed] = useState(false);

  // 로그인 쿠키는 백엔드만 지울 수 있어서, 백엔드가 성공했을 때만 로그아웃합니다.
  async function handleLogout() {
    try {
      await api<LogoutResponse>("/logout", {});
      setLogoutFailed(false);
      logout();
      router.push("/");
    } catch {
      setLogoutFailed(true);
    }
  }

  return (
    <>
      <Link
        href={loggedIn ? "/admin" : "/login"}
        aria-label="관리자 홈 또는 로그인"
        className="rounded-md px-1 py-1.5 sm:px-1.5 hover:bg-muted transition-colors"
      >
        <User className="size-5 stroke-[1.75]" />
      </Link>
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
