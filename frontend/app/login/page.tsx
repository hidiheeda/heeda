import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GOOGLE_LOGIN_URL } from "@/lib/api";

// 로그인하지 못한 이유로, 백엔드가 주소에 붙여 주는 값입니다.
const RESULT_MESSAGE: Record<string, string> = {
  requested: "가입 신청을 보냈습니다. 관리자가 승인하면 로그인할 수 있습니다.",
  not_registered: "가입되지 않은 계정입니다. 먼저 회원가입을 신청해 주세요.",
  pending: "관리자 승인을 기다리고 있습니다. 승인되면 로그인할 수 있습니다.",
  rejected: "가입이 거절된 계정입니다.",
  cancelled: "구글 로그인을 취소했습니다.",
  failed: "구글 로그인에 실패했습니다. 다시 시도해 주세요.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ result?: string | string[] }>;
}) {
  const { result } = await searchParams;
  const message = typeof result === "string" ? RESULT_MESSAGE[result] : undefined;
  const waiting = result === "requested" || result === "pending";

  return (
    <main className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>로그인</CardTitle>
          <CardDescription>승인된 회원만 구글 계정으로 로그인할 수 있습니다.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {message && (
            <p role="alert" className={waiting ? "text-sm font-medium" : "text-sm text-destructive"}>
              {message}
            </p>
          )}
          <a href={GOOGLE_LOGIN_URL} className={buttonVariants({ variant: "outline" })}>
            Google로 로그인
          </a>
          <p className="text-center text-sm text-muted-foreground">
            처음이라면{" "}
            <Link href="/signup" className="underline underline-offset-4">
              회원가입
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
