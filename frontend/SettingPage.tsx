import { useState } from "react";
import { Home, Settings, Star, User } from "lucide-react";

type SettingMenu = "내 정보 관리" | "문의" | "내 활동 내역";

const MENUS: SettingMenu[] = ["내 정보 관리", "문의", "내 활동 내역"];

const MENU_CONTENT: Record<
  SettingMenu,
  { description: string; items: { label: string; value: string }[] }
> = {
  "내 정보 관리": {
    description: "관리자 계정 기본 정보입니다.",
    items: [
      { label: "권한 등급", value: "관리자" },
      { label: "계정 상태", value: "활성" },
      { label: "보안 알림", value: "사용 중" },
    ],
  },
  문의: {
    description: "최근 등록된 문의 내역입니다.",
    items: [
      { label: "서비스 이용 시간 문의", value: "답변 완료" },
      { label: "관리자 권한 확인 요청", value: "검토 중" },
      { label: "챗 응답 형식 개선 제안", value: "접수됨" },
    ],
  },
  "내 활동 내역": {
    description: "최근 시스템 활동 기록입니다.",
    items: [
      { label: "관리자 홈 접속", value: "방금 전" },
      { label: "로그인 승인 완료", value: "오늘" },
      { label: "메인 페이지 조회", value: "오늘" },
    ],
  },
};

type SettingPageProps = {
  userEmail?: string | null;
  bookmarked: boolean;
  onGoHome: () => void;
  onGoLogin: () => void;
  onRefresh: () => void;
  onToggleBookmark: () => void;
};

export default function SettingPage({
  userEmail,
  bookmarked,
  onGoHome,
  onGoLogin,
  onRefresh,
  onToggleBookmark,
}: SettingPageProps) {
  const [selectedMenu, setSelectedMenu] = useState<SettingMenu>("내 정보 관리");
  const currentContent = MENU_CONTENT[selectedMenu];

  return (
    <div className="flex-1 bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-6 py-12 sm:pr-20 lg:pr-6">
        <header className="flex items-center justify-between">
          <nav aria-label="관리자 홈 도구" className="flex items-center gap-4">
            <button
              type="button"
              aria-label="홈"
              title="홈으로"
              onClick={onGoHome}
              className="rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
            >
              <Home className="size-6 stroke-[1.75]" />
            </button>

            <button
              type="button"
              aria-label="로그인 창"
              title="로그인 창으로"
              onClick={onGoLogin}
              className="rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
            >
              <User className="size-6 stroke-[1.75]" />
            </button>

            <button
              type="button"
              aria-label="새로고침"
              title="현재 페이지 새로고침"
              onClick={onRefresh}
              className="rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
            >
              <Settings className="size-6 stroke-[1.75]" />
            </button>

            <button
              type="button"
              aria-label={bookmarked ? "북마크 해제" : "북마크"}
              aria-pressed={bookmarked}
              title={bookmarked ? "북마크 해제" : "북마크"}
              onClick={onToggleBookmark}
              className="rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer"
            >
              <Star
                className={`size-6 stroke-[1.75] ${
                  bookmarked ? "fill-amber-400 text-amber-500" : ""
                }`}
              />
            </button>
          </nav>

          {bookmarked && (
            <span className="text-xs text-muted-foreground">북마크됨</span>
          )}
        </header>

        <main className="grid grid-cols-1 gap-4 sm:grid-cols-[170px_1fr]">
          <aside
            aria-label="관리자 메뉴"
            className="min-h-[340px] border border-foreground/70 bg-background p-3"
          >
            <ul className="flex flex-col gap-1">
              {MENUS.map((menu) => {
                const active = selectedMenu === menu;
                return (
                  <li key={menu}>
                    <button
                      type="button"
                      onClick={() => setSelectedMenu(menu)}
                      aria-current={active ? "page" : undefined}
                      className={`w-full rounded px-2 py-1.5 text-left text-sm transition-colors cursor-pointer ${
                        active
                          ? "bg-muted font-semibold text-foreground"
                          : "text-foreground/80 hover:bg-muted/60"
                      }`}
                    >
                      {menu}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <section
            aria-label="메뉴 상세 영역"
            className="min-h-[340px] border border-foreground/70 bg-background p-5"
          >
            <h2 className="text-base font-semibold">{selectedMenu}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {currentContent.description}
            </p>

            <dl className="mt-5 divide-y divide-border border-t border-b border-border text-sm">
              {selectedMenu === "내 정보 관리" && userEmail && (
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-muted-foreground">이메일</dt>
                  <dd className="font-medium">{userEmail}</dd>
                </div>
              )}
              {currentContent.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-2.5"
                >
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>
      </div>
    </div>
  );
}
