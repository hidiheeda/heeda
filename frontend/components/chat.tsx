"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/lib/stores";
import { api, type ChatRequest, type ChatResponse } from "@/lib/api";
import mascotFront from "@/assets/mascot-front.svg";
import mascotFrontDark from "@/assets/mascot-front-dark.svg";

type Role = "user" | "assistant" | "error";
type Message = { role: Role; text: string };

// 화면에 보이는 말하는 사람 이름입니다.
const ROLE_LABEL: Record<Role, string> = { user: "나", assistant: "희다", error: "오류" };

// 움직이는 사이트 마스코트입니다. 라이트/다크 모드에 맞는 그림만 보입니다.
function Mascot() {
  return (
    <div className="flex h-full flex-1 items-center justify-center">
      <Image src={mascotFront} alt="희다 마스코트 뱁새" className="aspect-4/3 w-full max-w-md object-cover object-[50%_73%] dark:hidden" />
      <Image src={mascotFrontDark} alt="희다 마스코트 뱁새" className="hidden aspect-4/3 w-full max-w-md object-cover object-[50%_73%] dark:block" />
    </div>
  );
}

// 채팅은 로그인한 경우에만 보입니다. 로그인 전이나 대화가 없을 때는 마스코트를 보여줍니다.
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
      const { answer } = await api<ChatResponse>("/chat", {
        question: text,
      } satisfies ChatRequest);
      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: answer },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "error",
          text: error instanceof Error ? error.message : "백엔드에 연결할 수 없습니다.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  if (!loggedIn) return <Mascot />;

  return (
    <>
      <section
        ref={conversation}
        role="log"
        aria-label="대화 기록"
        style={{ flex: 1, minHeight: 0, overflowY: "auto", overflowWrap: "anywhere" }}
      >
        {messages.length === 0 && <Mascot />}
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
