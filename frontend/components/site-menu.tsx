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
import neonIcon from "@/assets/sites/neon.svg";
import ollamaIcon from "@/assets/sites/ollama.svg";
import openaiIcon from "@/assets/sites/openai.svg";
import vercelIcon from "@/assets/sites/vercel.svg";

const SITE_GROUPS = [
  {
    title: "AI 사이트",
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
    title: "개발 사이트",
    sites: [
      { label: "GitHub", href: "https://github.com", icon: githubIcon },
      { label: "Cloudflare", href: "https://www.cloudflare.com", icon: cloudflareIcon },
      { label: "Vercel", href: "https://vercel.com", icon: vercelIcon },
      { label: "Neon", href: "https://neon.com", icon: neonIcon },
      { label: "Docker", href: "https://www.docker.com", icon: dockerIcon },
      { label: "Kubernetes", href: "https://kubernetes.io", icon: kubernetesIcon },
      { label: "AWS", href: "https://aws.amazon.com", icon: awsIcon },
    ],
  },
];

export function SiteMenu({ id }: { id: string }) {
  return (
    <nav
      id={id}
      popover="auto"
      aria-label="사이트 바로가기"
      className="fixed inset-y-0 right-20 left-auto my-auto h-fit max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-border bg-background p-3 text-foreground shadow-lg"
    >
      <div className="grid grid-cols-2 gap-2">
        {SITE_GROUPS.map((group) => (
          <section key={group.title} className="w-44">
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
                    <img src={site.icon} alt="" className="size-5.5 rounded-sm object-contain" />
                    {site.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}
