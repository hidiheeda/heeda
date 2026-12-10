import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 로컬 프론트엔드 + 환경변수 CORS_ALLOW_ORIGINS(쉼표 구분)에 적힌 도메인만 허용합니다.
allow_origins = ["http://127.0.0.1:5173", "http://localhost:5173"]
allow_origins += [
    origin.strip()
    for origin in os.getenv("CORS_ALLOW_ORIGINS", "").split(",")
    if origin.strip()
]

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_methods=["GET"],
)


@app.get("/health")
def health():
    return {"status": "ok"}
