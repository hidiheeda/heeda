"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/lib/stores";
import { API_BASE_URL, type ChatRequest, type ChatResponse } from "@/lib/api";

type Role = "user" | "assistant" | "error";
type Message = { role: Role; text: string };

// 화면에 보이는 말하는 사람 이름입니다.
const ROLE_LABEL: Record<Role, string> = { user: "나", assistant: "희다", error: "오류" };

// 로그인한 경우에만 보입니다.
export function Chat() {
  const loggedIn = useAuthStore((state) => state.loggedIn);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);

  const conversation = useRef<HTMLElement>(null);

  useEffect(() => {
    const panel = conversation.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [messages, sending]);

  async function sendQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || sending) return;

    setMessages((previous) => [...previous, { role: "user", text }]);
    setQuestion("");
    setSending(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text } satisfies ChatRequest),
      });
      if (!response.ok) throw new Error("요청 실패");

      const { answer }: ChatResponse = await response.json();
      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: answer },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "error", text: "백엔드에 연결할 수 없습니다." },
      ]);
    } finally {
      setSending(false);
    }
  }

  if (!loggedIn) return null;

  return (
    <>
      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowWrap: "anywhere" }}
      >
        {messages.map((message, index) => (
          <article
            key={index}
            aria-label={message.role === "user" ? "내 질문" : ROLE_LABEL[message.role]}
            style={{
              marginBlock: message.role === "user" ? "24px 12px" : "0 24px",
              whiteSpace: "pre-wrap",
              lineHeight: 1.6,
              ...(message.role === "user" && {
                width: "fit-content",
                maxWidth: "80%",
                marginLeft: "auto",
                background: "var(--muted)",
                borderRadius: 12,
                padding: "8px 12px",
              }),
            }}
          >
            {message.role !== "user" && <strong>{ROLE_LABEL[message.role]}</strong>}
            <div>{message.text}</div>
          </article>
        ))}
        {sending && <p>희다가 답변을 준비하고 있습니다.</p>}
      </section>
      <form onSubmit={sendQuestion} className="flex items-center gap-2 py-2">
        <Label htmlFor="question" className="max-sm:sr-only">질문</Label>
        <Input
          id="question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          className="min-w-0 flex-1"
        />
        <Button disabled={sending} type="submit">
          {sending ? "응답 대기 중" : "보내기"}
        </Button>
      </form>
    </>
  );
}
