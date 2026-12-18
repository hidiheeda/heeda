// 백엔드(FastAPI) 주소입니다. 비어 있으면 같은 도메인의 /api 를 사용합니다(로컬 개발).
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "")

// 구글 로그인을 시작하는 백엔드 주소입니다. 화면을 이동해야 하므로 api()로 부르지 않습니다.
export const GOOGLE_LOGIN_URL = `${API_BASE_URL}/api/auth/google`

// 백엔드가 실패 응답(4xx/5xx)을 보냈을 때 던지는 에러입니다.
export class ApiError extends Error {
    constructor(public readonly status: number, message: string) {
        super(message)
    }
}

// 모든 백엔드 요청은 이 함수를 거칩니다. body가 있으면 POST, 없으면 GET으로 보냅니다.
// body가 파일(Blob)이면 JSON으로 바꾸지 않고 파일 그대로 보냅니다.
// path 예: "/chat" → `${API_BASE_URL}/api/chat`
export async function api<T>(path: string, body?: unknown): Promise<T> {
    const isFile = body instanceof Blob
    let response: Response

    try {
        response = await fetch(`${API_BASE_URL}/api${path}`, {
            method: body === undefined ? "GET" : "POST",
            // 배포에서는 백엔드 주소가 달라서, 로그인 쿠키를 함께 보내려면 필요합니다.
            credentials: "include",
            headers:
                body === undefined
                    ? undefined
                    : { "Content-Type": isFile ? "application/octet-stream" : "application/json" },
            body: body === undefined ? undefined : isFile ? body : JSON.stringify(body),
        })
    } catch {
        throw new Error("백엔드에 연결할 수 없습니다.")
    }   

    if (!response.ok) {
        const errorBody: { detail?: unknown } | null = await response.json().catch(() => null)
        const detail =
            typeof errorBody?.detail === "string"
                ? errorBody.detail
                : response.status >= 500
                    ? "백엔드에 연결할 수 없습니다. 서버가 실행 중인지 확인하세요."
                    : "요청에 실패했습니다."
        throw new ApiError(response.status, detail)
    }

    try {
        return (await response.json()) as T
    } catch {
        throw new Error("백엔드 응답을 읽을 수 없습니다. API 주소를 확인하세요.")
    }
}

// API 계약: 백엔드 Pydantic 모델(backend/main.py, saju_controller.py)과 같은 키를 씁니다.
export type ChatRequest = { question: string }
export type ChatResponse = { answer: string }

export type LoginRequest = { email: string; password: string }
export type LoginResponse = { ok: boolean; email: string; is_admin: boolean }
export type MeResponse = { logged_in: boolean; email: string | null; is_admin: boolean }

export type LogoutResponse = { ok: boolean }

export type UserItem = {
    user_id: string
    email: string
    name: string
    status: "pending" | "approved" | "rejected"
    created_at: string
}
export type UserListResponse = { users: UserItem[] }
export type UserStatusRequest = { status: "approved" | "rejected" }
export type UserStatusResponse = { ok: boolean }

export type MessageRequest = { content: string }
export type MessageSendResponse = { ok: boolean }
export type MessageItem = {
    id: number
    nickname: string
    content: string
    created_at: string
    is_mine: boolean
}
export type MessageListResponse = { messages: MessageItem[] }

export type MailRequest = { email: string; subject: string; message: string }
export type MailResponse = { ok: boolean }
export type InquiryItem = { id: number; email: string; subject: string; message: string; created_at: string }
export type InquiryListResponse = { inquiries: InquiryItem[]; total: number; page: number; page_size: number }
export type AdminMailRequest = { to_email: string; subject: string; message: string }

export type FeaturePreviewResponse = {
    row_count: number
    column_count: number
    columns: string[]
    preview_rows: string[][]
}
export type FeatureUploadResponse = { file_name: string; size: number; csv_file_name: string | null }

export type HealthResponse = { status: string }

// backend/seoul/model/allocation_request.py, allocation_result.py
export type AllocationStrategyName = "equal" | "proportional" | "weighted" | "greedy" | "integer_programming" | "genetic"
export type AllocationRequest = {
    year: number
    total_count: number
    min_per_district: number
    max_per_district: number
    strategy: AllocationStrategyName
}
export type DistrictAllocation = {
    district: string
    cctv_count: number
    added_count: number
    current_arrest_rate: number
    expected_arrest_rate: number
}
export type AllocationResponse = {
    year: number
    strategy: AllocationStrategyName
    total_count: number
    min_per_district: number
    max_per_district: number
    current_arrest_rate: number
    expected_arrest_rate: number
    districts: DistrictAllocation[]
}
