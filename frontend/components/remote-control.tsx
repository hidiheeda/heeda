import type { ReactNode } from "react";
import { Mail } from "lucide-react";

type RemoteLink = {
  label: string;
  href: string;
  icon: ReactNode;
};

const AI_LINKS: RemoteLink[] = [
  {
    label: "클로드",
    href: "https://claude.ai",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="size-4">
        <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
      </svg>
    ),
  },
  {
    label: "챗지피티",
    href: "https://chatgpt.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <path d="M12 3a4.5 4.5 0 0 1 3.9 2.25A4.5 4.5 0 0 1 20 9.5a4.5 4.5 0 0 1-1.1 3A4.5 4.5 0 0 1 16.5 20a4.5 4.5 0 0 1-4.5-1.1A4.5 4.5 0 0 1 7.5 20a4.5 4.5 0 0 1-2.4-7.5A4.5 4.5 0 0 1 4 9.5a4.5 4.5 0 0 1 4.1-4.25A4.5 4.5 0 0 1 12 3Z" />
        <circle cx="12" cy="12" r="2.2" />
      </svg>
    ),
  },
  {
    label: "제미나이",
    href: "https://gemini.google.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" className="size-4">
        <path d="M12 3c.9 5.2 3.8 8.1 9 9-5.2.9-8.1 3.8-9 9-.9-5.2-3.8-8.1-9-9 5.2-.9 8.1-3.8 9-9Z" />
      </svg>
    ),
  },
  {
    label: "그록",
    href: "https://grok.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" className="size-4">
        <circle cx="12" cy="12" r="7.5" />
        <path d="M7.5 16.5 18 6" />
      </svg>
    ),
  },
];

const SOCIAL_LINKS: RemoteLink[] = [
  {
    label: "스레드",
    href: "https://www.threads.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.3 6.7" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <path d="M4 4l16 16M20 4 4 20" />
      </svg>
    ),
  },
  {
    label: "인스타그램",
    href: "https://www.instagram.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "링크드인",
    href: "https://www.linkedin.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
        <path d="M8 10.5v5.5M8 7.5v.01M12 16v-3.5a2 2 0 0 1 4 0V16" />
      </svg>
    ),
  },
  {
    label: "유튜브",
    href: "https://www.youtube.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <rect x="3" y="5.5" width="18" height="13" rx="3.5" />
        <path d="m10 9.5 5 2.5-5 2.5v-5Z" />
      </svg>
    ),
  },
];

const MAIL_ADDRESS = "hidiheeda@gmail.com";

const LINK_CLASS =
  "flex size-9 items-center justify-center rounded-xl text-foreground/75 transition-colors hover:bg-muted hover:text-foreground";

function RemoteLinkList({ items }: { items: RemoteLink[] }) {
  return (
    <ul className="flex flex-col items-center gap-1.5">
      {items.map((item) => (
        <li key={item.label}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className={LINK_CLASS}
          >
            {item.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function RemoteControl() {
  return (
    <aside
      aria-label="빠른 링크 리모콘"
      className="fixed top-20 right-4 bottom-14 z-40 hidden flex-col items-center justify-between gap-4 overflow-y-auto [scrollbar-width:none] rounded-2xl border border-border bg-background/95 px-1.5 py-3 shadow-sm backdrop-blur sm:flex"
    >
      <RemoteLinkList items={SOCIAL_LINKS} />

      <div className="flex flex-col items-center gap-1.5">
        <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
          AI
        </span>
        <RemoteLinkList items={AI_LINKS} />
      </div>

      <a
        href={`mailto:${MAIL_ADDRESS}`}
        aria-label="나에게 메일 보내기"
        title={`나에게 메일 보내기 (${MAIL_ADDRESS})`}
        className={`${LINK_CLASS} shrink-0`}
      >
        <Mail className="size-4 stroke-[1.75]" aria-hidden="true" />
      </a>
    </aside>
  );
}
