from datetime import datetime
import os
from pathlib import Path
import re

import httpx
from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

load_dotenv(Path(__file__).with_name(".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = (
    os.getenv("SUPABASE_KEY")
    or os.getenv("SUPABASE_PUBLISHABLE_KEY")
    or os.getenv("SUPABASE_ANON_KEY")
    or os.getenv("SUPABASE_PUBLISHABLE_KYE")
    or ""
)

allow_origins = ["http://127.0.0.1:5173", "http://localhost:5173"]
extra_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ALLOW_ORIGINS", "").split(",")
    if origin.strip()
]
vercel_url = os.getenv("VERCEL_URL", "").strip()
if vercel_url:
    extra_origins.append(f"https://{vercel_url}")

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[*allow_origins, *extra_origins],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)
router = APIRouter()

CAPITALS = {
    "한국": "서울",
    "대한민국": "서울",
    "미국": "워싱턴 D.C.",
    "일본": "도쿄",
    "중국": "베이징",
}

# '한국 수도는 어디야?'와 같은 짧은 질문 형식만 받습니다.
CAPITAL_QUESTION = re.compile(
    r"(대한민국|한국|미국|일본|중국)(?:\s*의)?\s*수도"
    r"(?:\s*[는가])?\s*(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

PLANETS = {
"수성": "1번째",
"금성": "2번째",
"지구": "3번째",
"화성": "4번째",
"목성": "5번째",
"토성": "6번째",
"천왕성": "7번째",
"해왕성": "8번째",
}

# '지구는?'과 같은 짧은 질문 형식만 받습니다.
PLANET_QUESTION = re.compile(
    r"(수성|금성|지구|화성|목성|토성|천왕성|해왕성)(?:\s*의)?\s*위치"
    r"(?:\s*[는가])?\s*(?:어디(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

CURRENCIES = {
    "한국": "원",
    "미국": "달러",
    "일본": "엔",
    "중국": "위안",
    "영국": "파운드",
}

# '한국은?'과 같은 짧은 질문 형식만 받습니다.
CURRENCY_QUESTION = re.compile(
    r"(한국|미국|일본|중국|영국)(?:\s*의)?\s*통화"
    r"(?:\s*[는가])?\s*(?:뭐(?:야|예요|인가요|입니까|인지\s*알려\s*줘)?|"
    r"뭐(?:야|예요|죠)?|알려\s*줘)?\s*[?!.]*"
)

class Question(BaseModel):
    question: str


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/login")
def login(data: LoginRequest):
    email = data.email.strip()
    password = data.password
    if not email or not password:
        raise HTTPException(
            status_code=400,
            detail="이메일과 비밀번호를 입력해 주세요.",
        )

    #프론트에서 넘어온 이메일과 진입시간을 작성하는 로그
    
    print(f"[LOGIN] email={email}, entered_at={datetime.now().isoformat(timespec='seconds')}", flush=True)

    if not SUPABASE_URL or not SUPABASE_KEY:
        raise HTTPException(
            status_code=500,
            detail="Supabase 환경 변수가 설정되지 않았습니다.",
        )

    try:
        response = httpx.post(
            f"{SUPABASE_URL}/auth/v1/token?grant_type=password",
            headers={
                "apikey": SUPABASE_KEY,
                "Content-Type": "application/json",
            },
            json={"email": email, "password": password},
            timeout=10.0,
        )
    except httpx.HTTPError:
        raise HTTPException(
            status_code=502,
            detail="Supabase 인증 서버에 연결할 수 없습니다.",
        )

    if response.status_code == 200:
        payload = response.json()
        if payload.get("access_token"):
            user = payload.get("user") or {}
            return {"ok": True, "email": user.get("email", email)}

    error_body = {}
    try:
        error_body = response.json()
    except ValueError:
        pass

    error_code = error_body.get("error_code", "")
    if error_code == "email_not_confirmed":
        detail = "이메일 인증이 완료되지 않았습니다."
    elif response.status_code in (400, 401, 403, 422):
        detail = "이메일 또는 비밀번호가 올바르지 않습니다."
    else:
        detail = "로그인 승인에 실패했습니다."

    raise HTTPException(status_code=401, detail=detail)

@router.post("/chat")
def chat(data: Question):
    match = CURRENCY_QUESTION.fullmatch(data.question.strip())
    if match:
        country = match.group(1)
        return {"answer": f"{CURRENCIES[country]}입니다."}

    return {"answer": "해당 정보가 없습니다."}


app.include_router(router)
app.include_router(router, prefix="/api")