import Image from "next/image";
import Link from "next/link";
import logo from "@/app/icon1.png";
import { MailButton } from "@/components/mail-button";
import { cn } from "@/lib/utils";
import awsIcon from "@/assets/sites/aws.svg";
import claudeIcon from "@/assets/sites/claude.svg";
import cloudflareIcon from "@/assets/sites/cloudflare.svg";
import dockerIcon from "@/assets/sites/docker.svg";
import geminiIcon from "@/assets/sites/gemini.svg";
import githubIcon from "@/assets/sites/github.svg";
import grokIcon from "@/assets/sites/grok.svg";
import higgsfieldIcon from "@/assets/sites/higgsfield.png";
import huggingfaceIcon from "@/assets/sites/huggingface.svg";
import kubernetesIcon from "@/assets/sites/kubernetes.svg";
import langcookIcon from "@/assets/sites/langcook.svg";
import naebiseoIcon from "@/assets/sites/naebiseo.svg";
import naverDictIcon from "@/assets/sites/naver-dict.png";
import neonIcon from "@/assets/sites/neon.svg";
import nextjsIcon from "@/assets/sites/nextjs.svg";
import oedIcon from "@/assets/sites/oed.png";
import ollamaIcon from "@/assets/sites/ollama.svg";
import openaiIcon from "@/assets/sites/openai.svg";
import stdictIcon from "@/assets/sites/stdict.ico";
import supabaseIcon from "@/assets/sites/supabase.svg";
import vercelIcon from "@/assets/sites/vercel.svg";

// 검은색 로고는 다크모드에서 밝게 반전합니다. (hue-rotate는 AWS의 주황색 유지용)
const BLACK_ICONS = [
  openaiIcon,
  grokIcon,
  ollamaIcon,
  githubIcon,
  vercelIcon,
  nextjsIcon,
  awsIcon,
];

const SITE_GROUPS = [
  {
    title: "사전",
    sites: [
      { label: "표준국어대사전", href: "https://kdict.korean.go.kr/standard/main/main.do", icon: stdictIcon },
      { label: "네이버사전", href: "https://dict.naver.com", icon: naverDictIcon },
      { label: "옥스퍼드영어사전", href: "https://www.oed.com", icon: oedIcon },
    ],
  },
  {
    title: "개발 도구",
    sites: [
      { label: "GitHub", href: "https://github.com", icon: githubIcon },
      { label: "Cloudflare", href: "https://www.cloudflare.com", icon: cloudflareIcon },
      { label: "Vercel", href: "https://vercel.com", icon: vercelIcon },
      { label: "Next.js", href: "https://nextjs.org/", icon: nextjsIcon },
      { label: "Neon", href: "https://neon.com", icon: neonIcon },
      { label: "Supabase", href: "https://supabase.com", icon: supabaseIcon },
      { label: "Docker", href: "https://www.docker.com", icon: dockerIcon },
      { label: "Kubernetes", href: "https://kubernetes.io", icon: kubernetesIcon },
      { label: "AWS", href: "https://aws.amazon.com", icon: awsIcon },
      { label: "LangCook", href: "https://langcook.com/", icon: langcookIcon },
      { label: "내비서", href: "https://www.naebiseo.com/", icon: naebiseoIcon },
    ],
  },
  {
    title: "AI 도구",
    sites: [
      { label: "ChatGPT", href: "https://chatgpt.com", icon: openaiIcon },
      { label: "Claude", href: "https://claude.ai", icon: claudeIcon },
      { label: "Gemini", href: "https://gemini.google.com", icon: geminiIcon },
      { label: "Grok", href: "https://grok.com", icon: grokIcon },
      { label: "Hugging Face", href: "https://huggingface.co", icon: huggingfaceIcon },
      { label: "Higgsfield", href: "https://higgsfield.ai", icon: higgsfieldIcon },
      { label: "Ollama", href: "https://ollama.com", icon: ollamaIcon },
    ],
  },
];

const SOCIAL_LINKS = [
  {
    label: "유튜브",
    href: "https://www.youtube.com/@%ED%9D%AC%EB%94%94%ED%9D%AC%EB%8B%A4",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <rect x="3" y="5.5" width="18" height="13" rx="3.5" />
        <path d="m10 9.5 5 2.5-5 2.5v-5Z" />
      </svg>
    ),
  },
  {
    label: "인스타그램",
    href: "https://www.instagram.com/hidiheeda/",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "스레드",
    href: "https://www.threads.com/@hidiheeda",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <circle cx="12" cy="12" r="3.5" />
        <path d="M15.5 12v1.5a2.5 2.5 0 0 0 5 0V12a8.5 8.5 0 1 0-3.3 6.7" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/hidiheeda",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M4 4l16 16M20 4 4 20" />
      </svg>
    ),
  },
  {
    label: "페이스북",
    href: "https://www.facebook.com/profile.php?id=61597149578305",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    label: "링크드인",
    href: "https://www.linkedin.com",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-5">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
        <path d="M8 10.5v5.5M8 7.5v.01M12 16v-3.5a2 2 0 0 1 4 0V16" />
      </svg>
    ),
  },
];

const ICON_LINK_CLASS =
  "flex size-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

// 모든 페이지 아래에 나오는 푸터입니다. 왼쪽은 로고와 SNS, 오른쪽은 외부 사이트 목록입니다.
export function SiteFooter() {
  return (
    <footer className="w-full shrink-0 border-t border-border">
      <div className="page-container grid gap-10 py-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 text-xl font-bold">
            <Image src={logo} alt="" width={40} height={40} className="size-10 dark:invert" />
            희다
          </Link>
          <ul className="mt-5 -ml-2 flex flex-wrap gap-1">
            {SOCIAL_LINKS.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className={ICON_LINK_CLASS}
                >
                  {item.icon}
                </a>
              </li>
            ))}
            <li>
              <MailButton className={ICON_LINK_CLASS} />
            </li>
          </ul>
          <p className="mt-5 text-xs text-muted-foreground">© 희다</p>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">
          {SITE_GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-sm font-semibold">{group.title}</h2>
              <ul className="mt-2">
                {group.sites.map((site) => (
                  <li key={site.label}>
                    <a
                      href={site.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-9.5 items-center gap-2 text-sm break-keep text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Image
                        src={site.icon}
                        alt=""
                        width={22}
                        height={22}
                        className={cn(
                          "size-5.5 shrink-0 rounded-sm object-contain",
                          BLACK_ICONS.includes(site.icon) && "dark:hue-rotate-180 dark:invert",
                        )}
                      />
                      {site.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
    </footer>
  );
}
