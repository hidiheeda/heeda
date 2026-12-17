import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GOOGLE_LOGIN_URL } from "@/lib/api";

// 백엔드가 구글 로그인에 실패했을 때 주소에 붙여 주는 값입니다.
const ERROR_MESSAGE: Record<string, string> = {
  cancelled: "구글 로그인을 취소했습니다.",
  failed: "구글 로그인에 실패했습니다. 다시 시도해 주세요.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;
  const errorMessage = typeof error === "string" ? ERROR_MESSAGE[error] : undefined;

  return (
    <main className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>로그인</CardTitle>
          <CardDescription>구글 계정으로 로그인합니다.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}
          <a href={GOOGLE_LOGIN_URL} className={buttonVariants({ variant: "outline" })}>
            Google로 로그인
          </a>
        </CardContent>
      </Card>
    </main>
  );
}
