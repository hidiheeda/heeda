import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { LoginForm } from "@/components/login-form";

type Message = { role: string; text: string };

type ChatResponse = { answer: string };

export default function Chat() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);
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

    setMessages((previous) => [...previous, { role: "나", text }]);
    setQuestion("");
    setSending(true);

    try {
      const response = await fetch("http://127.0.0.1:8080/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (!response.ok) throw new Error("요청 실패");

      const { answer }: ChatResponse = await response.json();
      setMessages((previous) => [
        ...previous,
        { role: "내비서", text: answer },
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "오류", text: "백엔드에 연결할 수 없습니다." },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function handleLogin({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    if (loggingIn) return;
    setLoginError(null);
    setLoggingIn(true);

    try {
      const response = await fetch("http://127.0.0.1:8080/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data: { ok?: boolean; detail?: string } | null = await response
        .json()
        .catch(() => null);

      if (!response.ok || !data?.ok) {
        setLoginError(data?.detail ?? "로그인에 실패했습니다.");
        return;
      }

      setLoggedIn(true);
    } catch {
      setLoginError("백엔드 인증 서버에 연결할 수 없습니다.");
    } finally {
      setLoggingIn(false);
    }
  }

  if (!loggedIn) {
    return (
      <div className="flex flex-1 items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm">
          <LoginForm
            onLogin={handleLogin}
            errorMessage={loginError}
            loading={loggingIn}
          />
        </div>
      </div>
    );
  }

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
            aria-label={message.role === "나" ? "내 질문" : message.role}
            style={{
              marginBlock: message.role === "나" ? "24px 12px" : "0 24px",
              whiteSpace: "pre-wrap",
              lineHeight: 1.6,
              ...(message.role === "나" && {
                width: "fit-content",
                maxWidth: "80%",
                marginLeft: "auto",
                background: "#edf2f7",
                borderRadius: 12,
                padding: "8px 12px",
              }),
            }}
          >
            {message.role !== "나" && <strong>{message.role}</strong>}
            <div>{message.text}</div>
          </article>
        ))}
        {sending && <p>내비서가 답변을 준비하고 있습니다.</p>}
      </section>
      <form onSubmit={sendQuestion} style={{ display: "flex", alignItems: "center", gap: 8, paddingBlock: 8 }}>
        <label htmlFor="question">질문</label>
        <input
          id="question"
          placeholder="한국 수도는 어디야?"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          required
          style={{ flex: 1, minWidth: 0 }}
        />
        <button disabled={sending} type="submit">
          {sending ? "응답 대기 중" : "보내기"}
        </button>
      </form>
    </>
  );
}
