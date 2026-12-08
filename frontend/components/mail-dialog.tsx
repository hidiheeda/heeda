import { useState, type FormEvent, type RefObject } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type MailDialogProps = {
  dialogRef: RefObject<HTMLDialogElement | null>;
};

export function MailDialog({ dialogRef }: MailDialogProps) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const sending = status === "sending";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = new FormData(event.currentTarget);
    setError(null);
    setStatus("sending");

    try {
      const response = await fetch("/api/mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          subject: form.get("subject"),
          message: form.get("message"),
        }),
      });
      const data: { ok?: boolean; detail?: unknown } | null = await response
        .json()
        .catch(() => null);

      if (!response.ok || !data?.ok) {
        setError(
          typeof data?.detail === "string"
            ? data.detail
            : "메일을 보내지 못했습니다.",
        );
        setStatus("idle");
        return;
      }
      setStatus("sent");
    } catch {
      setError("서버에 연결할 수 없습니다.");
      setStatus("idle");
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="mail-dialog-title"
      onClose={() => {
        setError(null);
        if (status === "sent") setStatus("idle");
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-background p-6 text-foreground shadow-lg backdrop:bg-black/40"
    >
      <div className="mb-5 flex items-center justify-between">
        <h2 id="mail-dialog-title" className="text-base font-semibold">
          메일 보내기
        </h2>
        <button
          type="button"
          aria-label="닫기"
          onClick={() => dialogRef.current?.close()}
          className="cursor-pointer rounded-md p-1 transition-colors hover:bg-muted"
        >
          <X className="size-5 stroke-[1.75]" aria-hidden="true" />
        </button>
      </div>

      {status === "sent" ? (
        <p role="status" className="py-6 text-center text-sm">
          메일을 보냈습니다. 감사합니다!
        </p>
      ) : (
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="mail-email">답장 받을 이메일</FieldLabel>
              <Input
                id="mail-email"
                name="email"
                type="email"
                placeholder="m@example.com"
                maxLength={254}
                readOnly={sending}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="mail-subject">제목</FieldLabel>
              <Input
                id="mail-subject"
                name="subject"
                maxLength={100}
                readOnly={sending}
                required
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="mail-message">내용</FieldLabel>
              <textarea
                id="mail-message"
                name="message"
                rows={6}
                maxLength={5000}
                readOnly={sending}
                required
                className="w-full resize-none rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none md:text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </Field>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={sending}>
              {sending ? "보내는 중..." : "보내기"}
            </Button>
          </FieldGroup>
        </form>
      )}
    </dialog>
  );
}
