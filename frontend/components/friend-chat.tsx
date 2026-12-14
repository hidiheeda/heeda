"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/lib/stores";
import {
  api,
  ApiError,
  type MessageItem,
  type MessageListResponse,
  type MessageRequest,
  type MessageSendResponse,
} from "@/lib/api";

const POLL_INTERVAL_MS = 2000;

// 로그인한 친구들이 함께 쓰는 단체 채팅방입니다.
export function FriendChat() {
  const loggedIn = useAuthStore((state) => state.loggedIn);

  return (
    <div className="absolute inset-0 flex flex-col gap-2 p-4">
      <h2 className="font-semibold">친구 채팅</h2>
      {loggedIn ? (
        <FriendChatRoom />
      ) : (
        <p className="text-sm text-muted-foreground">로그인하면 친구와 채팅할 수 있습니다.</p>
      )}
    </div>
  );
}

function FriendChatRoom() {
  const logout = useAuthStore((state) => state.logout);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const lastId = useRef(0);
  const log = useRef<HTMLDivElement>(null);

  // 실패 문구를 돌려줍니다. 로그인이 만료됐으면 로그아웃 상태로 바꿉니다.
  const readError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) logout();
      return error instanceof Error ? error.message : "백엔드에 연결할 수 없습니다.";
    },
    [logout],
  );

  const loadMessages = useCallback(async () => {
    try {
      const data = await api<MessageListResponse>(`/messages?after_id=${lastId.current}`);
      setLoadError(null);
      // 조회가 겹쳐 같은 메시지가 두 번 와도 한 번만 추가합니다.
      const fresh = data.messages.filter((message) => message.id > lastId.current);
      if (fresh.length === 0) return;
      lastId.current = fresh[fresh.length - 1].id;
      setMessages((previous) => [...previous, ...fresh]);
    } catch (error) {
      setLoadError(readError(error));
    }
  }, [readError]);

  // 탭이 보일 때만 2초마다 새 메시지를 조회합니다.
  useEffect(() => {
    function poll() {
      if (!document.hidden) void loadMessages();
    }
    poll();
    const timer = setInterval(poll, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [loadMessages]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = content.trim();
    if (!text || sending) return;

    setSending(true);
    setSendError(null);
    try {
      await api<MessageSendResponse>("/messages", { content: text } satisfies MessageRequest);
      setContent("");
      void loadMessages();
    } catch (error) {
      setSendError(readError(error));
    } finally {
      setSending(false);
    }
  }

  const errorMessage = sendError ?? loadError;

  return (
    <>
      <div
        ref={log}
        role="log"
        aria-label="친구 대화 기록"
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto"
      >
        {messages.map((message) => (
          <article
            key={message.id}
            className={cn("max-w-[85%]", message.is_mine ? "self-end" : "self-start")}
          >
            <p className={cn("text-xs text-muted-foreground", message.is_mine && "text-right")}>
              {message.is_mine ? "나" : message.nickname}{" "}
              {new Date(message.created_at).toLocaleTimeString("ko-KR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
            <p
              className={cn(
                "w-fit rounded-xl px-3 py-2 text-sm whitespace-pre-wrap wrap-anywhere",
                message.is_mine ? "ml-auto bg-primary text-primary-foreground" : "bg-muted",
              )}
            >
              {message.content}
            </p>
          </article>
        ))}
      </div>
      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}
      <form onSubmit={sendMessage} className="flex items-center gap-2">
        <Input
          aria-label="친구에게 보낼 메시지"
          placeholder="메시지 입력"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={500}
          autoComplete="off"
          required
          className="min-w-0 flex-1"
        />
        <Button type="submit" disabled={sending}>
          보내기
        </Button>
      </form>
    </>
  );
}
