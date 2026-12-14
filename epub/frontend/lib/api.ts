// 이펍 백엔드의 로그인 API입니다. 원고·책 저장은 components/epub-studio/api.ts가 맡습니다.
// body가 있으면 POST, 없으면 GET으로 보냅니다.
export async function api<T>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error("백엔드에 연결할 수 없습니다.");
  }

  if (!response.ok) {
    const errorBody: { detail?: unknown } | null = await response.json().catch(() => null);
    throw new Error(
      typeof errorBody?.detail === "string" ? errorBody.detail : "요청에 실패했습니다.",
    );
  }
  return (await response.json()) as T;
}

// API 계약: 백엔드 Pydantic 모델(model/auth_model.py)과 같은 키를 씁니다.
export type LoginRequest = { email: string; password: string };
export type LoginResponse = { ok: boolean; email: string };
export type LogoutResponse = { ok: boolean };
export type SessionResponse = { logged_in: boolean };
