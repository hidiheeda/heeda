// 백엔드(FastAPI) 주소입니다. 비어 있으면 같은 도메인의 /api 를 사용합니다(로컬 개발).
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "")

// API 계약: 백엔드 Pydantic 모델(backend/main.py, saju_controller.py)과 같은 키를 씁니다.
export type ApiError = { detail?: unknown }

export type ChatRequest = { question: string }
export type ChatResponse = { answer: string }

export type LoginRequest = { email: string; password: string }
export type LoginResponse = { ok: boolean; email: string }

export type MailRequest = { email: string; subject: string; message: string }
export type MailResponse = { ok: boolean }

export type HealthResponse = { status: string }
