"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores";

// 로그인 상태에 따라 바뀌는 네비바 오른쪽 버튼들입니다.
export function NavAuth() {
  const router = useRouter();
  const loggedIn = useAuthStore((state) => state.loggedIn);
  const logout = useAuthStore((state) => state.logout);

  return (
    <>
      <Link
        href={loggedIn ? "/admin" : "/login"}
        aria-label="관리자 홈 또는 로그인"
        className="rounded-md px-1 py-1.5 sm:px-1.5 hover:bg-muted transition-colors"
      >
        <User className="size-5 stroke-[1.75]" />
      </Link>
      {loggedIn ? (
        <Button
          variant="outline"
          onClick={() => {
            logout();
            router.push("/");
          }}
        >
          로그아웃
        </Button>
      ) : (
        <Button variant="outline" onClick={() => router.push("/login")}>
          로그인
        </Button>
      )}
    </>
  );
}
