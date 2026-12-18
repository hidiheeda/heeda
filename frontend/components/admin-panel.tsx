"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Home, Settings, Star, User } from "lucide-react";
import { AGENT_SEATS, BambooOffice, ROOM_LABELS, type RoomId } from "@/components/bamboo-office";
import { InquiryList, useInquiries } from "@/components/inquiry-list";
import { LoginForm } from "@/components/login-form";
import { UserManager } from "@/components/user-manager";
import { api, type UserListResponse } from "@/lib/api";
import { useAuthStore, useBookmarkStore } from "@/lib/stores";
import { cn } from "@/lib/utils";

const TOOL_CLASS = "rounded-md p-1.5 hover:bg-muted transition-colors cursor-pointer";

export function AdminPanel() {
  return <AdminGuard>{(onRefresh) => <AdminContent onRefresh={onRefresh} />}</AdminGuard>;
}

// 관리자에게만 children을 보여 주고, 로그인 전이면 관리자 로그인을 보여 줍니다. 메일 관리 페이지도 함께 씁니다.
export function AdminGuard({ children }: { children: (onRefresh: () => void) => ReactNode }) {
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
  return <div key={refreshKey} className="flex flex-1 flex-col">{children(() => setRefreshKey((prev) => prev + 1))}</div>;
}

function AdminContent({ onRefresh }: { onRefresh: () => void }) {
  const userEmail = useAuthStore((state) => state.userEmail);
  const { bookmarked, toggle } = useBookmarkStore();
  const router = useRouter();
  const [room, setRoom] = useState<RoomId>("study");
  const [pendingCount, setPendingCount] = useState(0);
  const { data: inquiryData, error: inquiryError } = useInquiries();

  // 접수처 위 말풍선(승인 대기 수)에 쓸 실제 데이터를 불러옵니다. 문의는 useInquiries가 불러옵니다.
  useEffect(() => {
    let alive = true;
    api<UserListResponse>("/users")
      .then(({ users }) => {
        if (alive) setPendingCount(users.filter((user) => user.status === "pending").length);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const badges: Partial<Record<RoomId, string>> = {
    reception: pendingCount > 0 ? `승인 대기 ${pendingCount}` : undefined,
    mailbox: inquiryData && inquiryData.total > 0 ? `문의 ${inquiryData.total}` : undefined,
    seoul: "빈자리 · 더미",
    saju: "빈자리 · 더미",
    epub: "빈자리 · 더미",
  };
  const seat = AGENT_SEATS.find(({ id }) => id === room);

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

      <main className="flex flex-col gap-4">
        <div>
          <h1 className="text-lg font-semibold">희다의 대나무숲 사무소</h1>
          <p className="text-sm text-muted-foreground">
            방을 누르면 아래에 그 방의 업무가 나옵니다. 연구실의 빈자리에는 앞으로 AI 에이전트들이 들어옵니다.
          </p>
        </div>

        <BambooOffice
          selected={room}
          badges={badges}
          onSelect={setRoom}
          onOpenMail={() => router.push("/admin/mail")}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="room-title" className="rounded-2xl border border-border bg-card p-4">
            <h2 id="room-title" className="text-base font-semibold">
              {ROOM_LABELS[room]}
            </h2>
            {room === "study" && (
              <>
                <p className="mt-1 text-sm text-muted-foreground">관리자 희다의 자리입니다.</p>
                <dl className="mt-4 divide-y divide-border border-t border-b border-border text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-muted-foreground">이메일</dt>
                    <dd className="font-medium">{userEmail}</dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-muted-foreground">권한</dt>
                    <dd className="font-medium">관리자</dd>
                  </div>
                </dl>
              </>
            )}
            {room === "reception" && (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  가입 신청을 승인하거나 거절합니다. 승인된 회원만 로그인할 수 있습니다.
                </p>
                <UserManager />
              </>
            )}
            {room === "mailbox" && (
              <p className="mt-1 text-sm text-muted-foreground">
                희디가 홈페이지 메일 봉투로 들어온 문의를 hi@hidiheeda.com으로 나릅니다. 같은 IP는 10분에 3통, 하루
                10통까지 보낼 수 있습니다. 받은 문의는 아래 목록에 있습니다.{" "}
                <Link href="/admin/mail" className="underline underline-offset-2">
                  메일 관리로 가기
                </Link>
              </p>
            )}
            {seat && (
              <>
                <p className="mt-1 text-sm text-muted-foreground">{seat.role}</p>
                <p className="mt-4 rounded-xl border border-dashed border-border p-3 text-sm">
                  아직 빈자리입니다. 이 방을 맡을 AI 에이전트를 연결하면 상태와 작업 기록이 여기에 나옵니다.
                </p>
              </>
            )}
          </section>

          <section aria-labelledby="inquiry-title" className="rounded-2xl border border-border bg-card p-4">
            <h2 id="inquiry-title" className="text-base font-semibold">
              문의 목록
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              최신 20개입니다. 전체 목록과 메일 쓰기는{" "}
              <Link href="/admin/mail" className="underline underline-offset-2">
                메일 관리
              </Link>
              에서 합니다.
            </p>
            <InquiryList data={inquiryData} error={inquiryError} />
          </section>
        </div>
      </main>
    </div>
  );
}
