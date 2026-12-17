"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Funnel, Grip, LogIn, LogOut } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { YinYangIcon } from "@/components/yin-yang-icon";
import { GOOGLE_LOGIN_URL } from "@/lib/api";
import { EPUB_URL } from "@/lib/epub-url";
import { useAuthStore } from "@/lib/stores";
import { useLogout } from "@/lib/use-logout";

const APPS = [
  { label: "피처작업", href: "/features", Icon: Funnel },
  ...(EPUB_URL ? [{ label: "이펍제작", href: EPUB_URL, Icon: BookOpen }] : []),
  { label: "사주", href: "/saju", Icon: YinYangIcon },
];

const TILE_CLASS =
  "flex h-20 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg text-xs font-medium transition-colors hover:bg-muted";

// 사이트 안의 주요 페이지로 바로 이동하는 런처입니다. 외부 사이트는 푸터에 있습니다.
export function AppLauncher() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const loggedIn = useAuthStore((state) => state.loggedIn);
  const { logoutFailed, handleLogout } = useLogout();

  async function handleLogoutClick() {
    if (await handleLogout()) setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label="런처"
        title="런처"
        className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
      >
        <Grip className="size-5 stroke-[1.75]" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-72 p-3">
        <nav aria-label="런처">
          <ul className="grid grid-cols-3 gap-1">
            <li>
              {loggedIn ? (
                <button type="button" onClick={handleLogoutClick} className={TILE_CLASS}>
                  <LogOut className="size-6 stroke-[1.75]" aria-hidden="true" />
                  {logoutFailed ? "다시 시도" : "로그아웃"}
                </button>
              ) : (
                // 로그인한 뒤 지금 보던 페이지로 돌아옵니다.
                <a
                  href={`${GOOGLE_LOGIN_URL}?next_path=${encodeURIComponent(pathname === "/login" ? "/" : pathname)}`}
                  className={TILE_CLASS}
                >
                  <LogIn className="size-6 stroke-[1.75]" aria-hidden="true" />
                  로그인
                </a>
              )}
            </li>
            {APPS.map(({ label, href, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={TILE_CLASS}
                >
                  <Icon className="size-6 stroke-[1.75]" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </PopoverContent>
    </Popover>
  );
}
