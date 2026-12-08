import { useRef, useState, type ReactNode } from "react";
import { LayoutGrid, Mail, X } from "lucide-react";
import { MailDialog } from "@/components/mail-dialog";
import { SITE_GROUPS, SiteMenu } from "@/components/site-menu";

type RemoteLink = {
  label: string;
  href: string;
  icon: ReactNode;
};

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
    href: "https://x.com/hidiheeda",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <path d="M4 4l16 16M20 4 4 20" />
      </svg>
    ),
  },
  {
    label: "인스타그램",
    href: "https://www.instagram.com/hidiheeda/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "페이스북",
    href: "https://www.facebook.com/profile.php?id=61597149578305",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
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
    href: "https://www.youtube.com/@%ED%9D%AC%EB%94%94%ED%9D%AC%EB%8B%A4",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
        <rect x="3" y="5.5" width="18" height="13" rx="3.5" />
        <path d="m10 9.5 5 2.5-5 2.5v-5Z" />
      </svg>
    ),
  },
];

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
  const mailDialogRef = useRef<HTMLDialogElement>(null);
  // 좁은 화면(폰)에서만 쓰는 펼침 상태. sm 이상에서는 항상 보입니다.
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={mobileOpen ? "리모콘 닫기" : "리모콘 열기"}
        aria-expanded={mobileOpen}
        aria-controls="remote-control"
        onClick={() => setMobileOpen((prev) => !prev)}
        className="fixed right-4 bottom-4 z-40 flex size-12 cursor-pointer items-center justify-center rounded-full border border-border bg-background shadow-lg sm:hidden"
      >
        {mobileOpen ? (
          <X className="size-5 stroke-[1.75]" aria-hidden="true" />
        ) : (
          <LayoutGrid className="size-5 stroke-[1.75]" aria-hidden="true" />
        )}
      </button>
      <aside
        id="remote-control"
        aria-label="빠른 링크 리모콘"
        className={`${mobileOpen ? "flex" : "hidden"} fixed right-4 bottom-20 z-40 max-h-[calc(100dvh-6rem)] flex-col items-center justify-between gap-4 overflow-y-auto [scrollbar-width:none] rounded-2xl border border-border bg-background/95 px-1.5 py-3 shadow-sm backdrop-blur sm:top-20 sm:bottom-14 sm:flex sm:max-h-none`}
      >
        <RemoteLinkList items={SOCIAL_LINKS} />

        <div className="flex flex-col items-center gap-1.5">
          {SITE_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              aria-label={`${group.title} 메뉴`}
              title={group.title}
              popoverTarget={group.id}
              className={`${LINK_CLASS} h-11 cursor-pointer flex-col gap-0.5`}
            >
              <group.Icon className="size-5 stroke-[1.75]" aria-hidden="true" />
              <span className="text-[10px] leading-none font-semibold">
                {group.shortLabel}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-label="나에게 메일 보내기"
          title="나에게 메일 보내기"
          onClick={() => mailDialogRef.current?.showModal()}
          className={`${LINK_CLASS} shrink-0 cursor-pointer`}
        >
          <Mail className="size-4 stroke-[1.75]" aria-hidden="true" />
        </button>
      </aside>
      {SITE_GROUPS.map((group) => (
        <SiteMenu key={group.id} group={group} />
      ))}
      <MailDialog dialogRef={mailDialogRef} />
    </>
  );
}
