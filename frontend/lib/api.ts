// 백엔드(FastAPI) 주소입니다. 비어 있으면 같은 도메인의 /api 를 사용합니다(로컬 개발).
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "")

// 사주 백엔드(saju/) 주소입니다. 비어 있으면 로컬 사주 서버(8081)를 사용합니다.
export const SAJU_API_URL = (process.env.NEXT_PUBLIC_SAJU_API_URL || "http://127.0.0.1:8081").replace(/\/+$/, "")
