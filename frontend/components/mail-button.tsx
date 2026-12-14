"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { MailDialog } from "@/components/mail-dialog";

// 누르면 메일 보내기 창을 여는 버튼입니다.
export function MailButton({ className }: { className: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="나에게 메일 보내기"
        title="나에게 메일 보내기"
        onClick={() => setOpen(true)}
        className={className}
      >
        <Mail className="size-5 stroke-[1.75]" aria-hidden="true" />
      </button>
      <MailDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
