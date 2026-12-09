"use client";

import Image from "next/image";
import { BookA, Bot, CodeXml } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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

export const SITE_GROUPS = [
  {
    id: "ai-menu",
    Icon: Bot,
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
  {
    id: "dev-menu",
    Icon: CodeXml,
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
    id: "dict-menu",
    Icon: BookA,
    title: "사전",
    sites: [
      { label: "표준국어대사전", href: "https://kdict.korean.go.kr/standard/main/main.do", icon: stdictIcon },
      { label: "네이버사전", href: "https://dict.naver.com", icon: naverDictIcon },
      { label: "옥스퍼드영어사전", href: "https://www.oed.com", icon: oedIcon },
    ],
  },
];

// 리모콘 버튼을 누르면 옆으로 사이트 목록이 열립니다.
export function SiteMenu({
  group,
  triggerClassName,
}: {
  group: (typeof SITE_GROUPS)[number];
  triggerClassName: string;
}) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${group.title} 메뉴`}
        title={group.title}
        className={triggerClassName}
      >
        <group.Icon className="size-5 stroke-[1.75]" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent side="left" sideOffset={12} className="w-52 gap-0 p-3">
        <nav aria-label={group.title}>
          <h2 className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
            {group.title}
          </h2>
          <ul>
            {group.sites.map((site) => (
              <li key={site.label}>
                <a
                  href={site.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 items-center gap-2.5 rounded-lg px-2 text-sm transition-colors hover:bg-muted"
                >
                  <Image
                    src={site.icon}
                    alt=""
                    width={22}
                    height={22}
                    className={cn(
                      "size-5.5 rounded-sm object-contain",
                      BLACK_ICONS.includes(site.icon) && "dark:hue-rotate-180 dark:invert",
                    )}
                  />
                  {site.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </PopoverContent>
    </Popover>
  );
}
