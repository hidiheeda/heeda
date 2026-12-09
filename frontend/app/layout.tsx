import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { NavBar } from "@/components/nav-bar";
import { RemoteControl } from "@/components/remote-control";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "희다",
};

// 기본은 라이트모드. 다크모드를 저장한 경우에만 첫 화면부터 적용합니다.
const THEME_SCRIPT = `try {
  if (localStorage.getItem("heeda_theme") === "dark") {
    document.documentElement.classList.add("dark");
  }
} catch {}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <div className="min-h-dvh flex flex-col bg-background text-foreground">
          <RemoteControl />
          <NavBar />
          <div className="page-container flex flex-1 flex-col pb-8 sm:pb-4">
            {children}
          </div>
          <footer className="h-10 w-full shrink-0 border-t border-foreground/70" />
        </div>
      </body>
    </html>
  );
}
