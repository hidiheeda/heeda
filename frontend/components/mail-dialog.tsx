"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  API_BASE_URL,
  type ApiError,
  type MailRequest,
  type MailResponse,
} from "@/lib/api";

type MailDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function MailDialog({ open, onOpenChange }: MailDialogProps) {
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
      const response = await fetch(`${API_BASE_URL}/api/mail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") ?? ""),
          subject: String(form.get("subject") ?? ""),
          message: String(form.get("message") ?? ""),
        } satisfies MailRequest),
      });
      const data: (Partial<MailResponse> & ApiError) | null = await response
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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setError(null);
          if (status === "sent") setStatus("idle");
        }
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>메일 보내기</DialogTitle>
        </DialogHeader>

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
                <Textarea
                  id="mail-message"
                  name="message"
                  rows={6}
                  maxLength={5000}
                  readOnly={sending}
                  required
                  className="resize-none"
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
      </DialogContent>
    </Dialog>
  );
}
