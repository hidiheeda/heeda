"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Funnel, Grip, LogIn } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { YinYangIcon } from "@/components/yin-yang-icon";

// 이펍제작은 따로 배포하는 서비스(epub/)입니다. 배포에서는 NEXT_PUBLIC_EPUB_URL에 그 도메인을 넣습니다.
const EPUB_URL =
  process.env.NEXT_PUBLIC_EPUB_URL ||
  (process.env.NODE_ENV === "development" ? "http://127.0.0.1:5174" : "");

const APPS = [
  { label: "로그인", href: "/login", Icon: LogIn },
  { label: "피처작업", href: "/features", Icon: Funnel },
  ...(EPUB_URL ? [{ label: "이펍제작", href: EPUB_URL, Icon: BookOpen }] : []),
  { label: "사주", href: "/saju", Icon: YinYangIcon },
];

// 사이트 안의 주요 페이지로 바로 이동하는 런처입니다. 외부 사이트는 푸터에 있습니다.
export function AppLauncher() {
  const [open, setOpen] = useState(false);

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
            {APPS.map(({ label, href, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex h-20 flex-col items-center justify-center gap-2 rounded-lg text-xs font-medium transition-colors hover:bg-muted"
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
