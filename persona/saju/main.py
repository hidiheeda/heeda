from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

allow_origins = ["http://127.0.0.1:5173", "http://localhost:5173"]
extra_origins: list[str] = []

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        *allow_origins,
        *extra_origins,
        "https://hidiheeda.com",
        "https://www.hidiheeda.com",
        "http://hidiheeda.com",
        "http://www.hidiheeda.com",
    ],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)
