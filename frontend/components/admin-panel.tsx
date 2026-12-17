"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, Settings, Star, User } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { Button } from "@/components/ui/button";
import { UserManager } from "@/components/user-manager";
import { useAuthStore, useBookmarkStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

type SettingMenu = "profile" | "users" | "inquiry" | "activity";

const MENUS: SettingMenu[] = ["profile", "users", "inquiry", "activity"];

const MENU_CONTENT: Record<
  SettingMenu,
  { label: string; description: string; items: { label: string; value: string }[] }
> = {
  profile: {
    label: "내 정보 관리",
    description: "관리자 계정 기본 정보입니다.",
    items: [
      { label: "권한 등급", value: "관리자" },
      { label: "계정 상태", value: "활성" },
      { label: "보안 알림", value: "사용 중" },
    ],
  },
  users: {
    label: "회원 관리",
    description: "가입 신청을 승인하거나 거절합니다. 승인된 회원만 로그인할 수 있습니다.",
    items: [],
  },
  inquiry: {
    label: "문의",
    description: "최근 등록된 문의 내역입니다.",
    items: [
      { label: "서비스 이용 시간 문의", value: "답변 완료" },
      { label: "관리자 권한 확인 요청", value: "검토 중" },
      { label: "챗 응답 형식 개선 제안", value: "접수됨" },
    ],
  },
  activity: {
    label: "내 활동 내역",
    description: "최근 시스템 활동 기록입니다.",
    items: [
      { label: "관리자 홈 접속", value: "방금 전" },
      { label: "로그인 승인 완료", value: "오늘" },
      { label: "메인 페이지 조회", value: "오늘" },
    ],
  },
};

const TOOL_CLASS = "rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer";

// 관리자에게만 관리자 화면을 보여 주고, 로그인 전이면 관리자 로그인을 보여 줍니다.
export function AdminPanel() {
  const router = useRouter();
  const checked = useAuthStore((state) => state.checked);
  const loggedIn = useAuthStore((state) => state.loggedIn);
  const isAdmin = useAuthStore((state) => state.isAdmin);
  const [refreshKey, setRefreshKey] = useState(0);

  // 일반 사용자는 첫 화면으로 보냅니다.
  useEffect(() => {
    if (loggedIn && !isAdmin) router.replace("/");
  }, [loggedIn, isAdmin, router]);

  if (!isAdmin && (loggedIn || !checked)) return null;
  if (!isAdmin) {
    return (
      <main className="flex flex-1 items-center justify-center">
        <LoginForm className="w-full max-w-md" />
      </main>
    );
  }
  return <AdminContent key={refreshKey} onRefresh={() => setRefreshKey((prev) => prev + 1)} />;
}

function AdminContent({ onRefresh }: { onRefresh: () => void }) {
  const userEmail = useAuthStore((state) => state.userEmail);
  const { bookmarked, toggle } = useBookmarkStore();
  const [selectedMenu, setSelectedMenu] = useState<SettingMenu>("profile");
  const currentContent = MENU_CONTENT[selectedMenu];

  return (
    <div className="flex flex-1 flex-col gap-4">
      <header className="flex items-center justify-between">
        <nav aria-label="관리자 홈 도구" className="-ml-1.5 flex items-center gap-4 text-foreground/80">
          <Link href="/" aria-label="홈" title="홈으로" className={TOOL_CLASS}>
            <Home className="size-5 stroke-[1.75]" />
          </Link>

          <Link href="/login" aria-label="로그인 창" title="로그인 창으로" className={TOOL_CLASS}>
            <User className="size-5 stroke-[1.75]" />
          </Link>

          <button
            type="button"
            aria-label="새로고침"
            title="현재 페이지 새로고침"
            onClick={onRefresh}
            className={TOOL_CLASS}
          >
            <Settings className="size-5 stroke-[1.75]" />
          </button>

          <button
            type="button"
            aria-label={bookmarked ? "북마크 해제" : "북마크"}
            aria-pressed={bookmarked}
            title={bookmarked ? "북마크 해제" : "북마크"}
            onClick={toggle}
            className={TOOL_CLASS}
          >
            <Star
              className={cn("size-5 stroke-[1.75]", bookmarked && "fill-primary text-primary")}
            />
          </button>
        </nav>

        {bookmarked && <span className="text-xs text-muted-foreground">북마크됨</span>}
      </header>

      <main className="grid flex-1 grid-cols-1 gap-4 max-sm:content-start sm:grid-cols-[170px_1fr] lg:grid-cols-[240px_1fr]">
        <aside
          aria-label="관리자 메뉴"
          className="border border-foreground/70 bg-card p-4 sm:min-h-[340px]"
        >
          <ul className="flex flex-col gap-1">
            {MENUS.map((menu) => {
              const active = selectedMenu === menu;
              return (
                <li key={menu}>
                  <Button
                    variant="ghost"
                    onClick={() => setSelectedMenu(menu)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "w-full justify-start",
                      active ? "bg-muted font-semibold text-foreground" : "font-normal text-foreground/80",
                    )}
                  >
                    {MENU_CONTENT[menu].label}
                  </Button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section
          aria-label="메뉴 상세 영역"
          className="border border-foreground/70 bg-card p-4 sm:min-h-[340px]"
        >
          <h2 className="text-base font-semibold">{currentContent.label}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{currentContent.description}</p>

          {selectedMenu === "users" ? (
            <UserManager />
          ) : (
            <dl className="mt-5 divide-y divide-border border-t border-b border-border text-sm">
              {selectedMenu === "profile" && userEmail && (
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-muted-foreground">이메일</dt>
                  <dd className="font-medium">{userEmail}</dd>
                </div>
              )}
              {currentContent.items.map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2.5">
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </main>
    </div>
  );
}
