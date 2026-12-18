"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, List, PenLine } from "lucide-react";
import heediImage from "@/assets/mascot-front.svg";
import heediDarkImage from "@/assets/mascot-front-dark.svg";
import { AdminGuard } from "@/components/admin-panel";
import { InquiryList, Pagination, useInquiries } from "@/components/inquiry-list";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api, type AdminMailRequest, type MailResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

// 대나무숲 사무소의 메일관리자 희디를 누르면 오는 메일 관리 페이지입니다.
// [메일 목록]이 기본 화면이고, [메일 쓰기]를 누르면 아래 목록 자리가 쓰기 화면으로 바뀝니다.
export function MailManager() {
  return <AdminGuard>{() => <MailManagerContent />}</AdminGuard>;
}

type View = "list" | "write";

const VIEWS: { id: View; label: string; icon: typeof List }[] = [
  { id: "list", label: "메일 목록", icon: List },
  { id: "write", label: "메일 쓰기", icon: PenLine },
];

function MailManagerContent() {
  const [view, setView] = useState<View>("list");
  const [page, setPage] = useState(1);
  const { data, error } = useInquiries(page);

  return (
    <main className="flex flex-col gap-4">
      <Link
        href="/admin"
        className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        대나무숲 사무소로
      </Link>

      <header className="flex flex-wrap items-center gap-4">
        <Image src={heediImage} alt="" className="size-16 dark:hidden" />
        <Image src={heediDarkImage} alt="" className="hidden size-16 dark:block" />
        <div className="mr-auto">
          <p className="text-xs text-muted-foreground">메일관리자 희디</p>
          <h1 className="text-2xl font-bold tracking-tight">메일 관리</h1>
        </div>
        <div role="group" aria-label="메일 화면 선택" className="flex gap-2">
          {VIEWS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm hover:bg-muted",
                view === id && "border-foreground bg-foreground font-semibold text-background hover:bg-foreground",
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </header>

      {view === "list" ? (
        <section aria-labelledby="mail-list-title" className="rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="mail-list-title" className="text-base font-semibold">
              메일 목록
            </h2>
            <p className="text-sm text-muted-foreground tabular-nums">
              전체 {data?.total ?? "—"}통 · 한 페이지 20통
            </p>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            홈페이지 메일 봉투로 받은 문의입니다. 제목을 누르면 내용이 펼쳐집니다.
          </p>
          <InquiryList key={page} data={data} error={error} />
          {data && data.total > 0 && (
            <Pagination page={page} total={data.total} pageSize={data.page_size} onChange={setPage} />
          )}
        </section>
      ) : (
        <MailWriter />
      )}
    </main>
  );
}

// 관리자가 hi@hidiheeda.com에서 메일을 보냅니다. [보내기]를 누르면 백엔드 main.py의 /send-email로 보냅니다.
function MailWriter() {
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setSending(true);
    setStatus(null);
    try {
      await api<MailResponse>("/send-email", {
        to_email: String(values.get("to_email") ?? ""),
        subject: String(values.get("subject") ?? ""),
        message: String(values.get("message") ?? ""),
      } satisfies AdminMailRequest);
      form.reset();
      setStatus({ ok: true, text: "메일을 보냈습니다." });
    } catch (caught) {
      setStatus({ ok: false, text: caught instanceof Error ? caught.message : "메일을 보내지 못했습니다." });
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-labelledby="mail-write-title" className="rounded-2xl border border-border bg-card p-4">
      <h2 id="mail-write-title" className="text-base font-semibold">
        메일 쓰기
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">hi@hidiheeda.com에서 보냅니다. 답장도 이 주소로 옵니다.</p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          받는 사람
          <Input name="to_email" type="email" required maxLength={254} placeholder="name@example.com" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          제목
          <Input name="subject" required maxLength={100} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          내용
          <Textarea name="message" required maxLength={5000} rows={10} />
        </label>
        {status && (
          <p role={status.ok ? "status" : "alert"} className={cn("text-sm", !status.ok && "text-destructive")}>
            {status.text}
          </p>
        )}
        <button
          type="submit"
          disabled={sending}
          className="flex cursor-pointer items-center justify-center gap-1.5 self-end rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PenLine className="size-4" aria-hidden="true" />
          {sending ? "보내는 중" : "보내기"}
        </button>
      </form>
    </section>
  );
}
