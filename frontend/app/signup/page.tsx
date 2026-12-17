import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GOOGLE_LOGIN_URL } from "@/lib/api";

export default function SignupPage() {
  return (
    <main className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>회원가입</CardTitle>
          <CardDescription>
            구글 계정으로 가입을 신청합니다. 관리자가 승인하면 로그인할 수 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            신청하면 구글 계정의 이름과 이메일이 저장됩니다.
          </p>
          <a
            href={`${GOOGLE_LOGIN_URL}?signup=true`}
            className={buttonVariants({ variant: "outline" })}
          >
            Google로 가입 신청
          </a>
          <p className="text-center text-sm text-muted-foreground">
            이미 승인받았다면{" "}
            <Link href="/login" className="underline underline-offset-4">
              로그인
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
