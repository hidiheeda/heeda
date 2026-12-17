"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, type LogoutResponse } from "@/lib/api";
import { useAuthStore } from "@/lib/stores";

// 로그인 쿠키는 백엔드만 지울 수 있어서, 백엔드가 성공했을 때만 로그아웃합니다.
export function useLogout() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [logoutFailed, setLogoutFailed] = useState(false);

  async function handleLogout(): Promise<boolean> {
    try {
      await api<LogoutResponse>("/logout", {});
      setLogoutFailed(false);
      logout();
      router.push("/");
      return true;
    } catch {
      setLogoutFailed(true);
      return false;
    }
  }

  return { logoutFailed, handleLogout };
}
