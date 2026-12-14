# 이펍제작 서비스

희다 사이트와 따로 실행하고, 따로 배포하고, 자기 도메인을 쓰는 독립 서비스입니다.

```text
브라우저 → epub/frontend (Next.js) → epub (FastAPI) → Supabase
```

- 희다(`frontend/`, `backend/`)와 코드를 공유하지 않습니다. 희다 런처에는 이 사이트로 가는 링크만 있습니다.
- 회원 계정과 테이블은 희다와 같은 Supabase 프로젝트를 씁니다. 테이블은 `data/epub_studio.sql`에 있습니다.
- 로그인 쿠키는 도메인마다 따로라서, 희다에 로그인했어도 이 사이트에서 다시 로그인합니다.

## 폴더

`saju/`와 같은 모양이고, 화면이 들어 있는 `frontend/`만 더 있습니다.

```text
epub/
├── main.py, requirements.txt, .env
├── controller/   요청을 받아 검사하고 Service를 부름
├── model/        요청·응답 모양
├── service/      로그인, 원고·책 저장
├── data/         Supabase 테이블을 만드는 SQL
└── frontend/     화면 (Next.js)
```

## 로컬 실행

```powershell
# 백엔드 (8081)
cd epub
python -m uvicorn main:app --host 127.0.0.1 --port 8081 --env-file .env --reload --reload-dir controller --reload-dir model --reload-dir service

# 프론트엔드 (5174)
cd epub\frontend
npm ci
npm run dev
```

`.env`에 `SUPABASE_URL`, `SUPABASE_KEY`가 필요합니다. `--reload-dir`는 `frontend/node_modules`까지 감시하느라 느려지지 않게 합니다. `main.py`를 고쳤을 때는 서버를 다시 켭니다.

## 배포 (Vercel)

1. 희다와 별개로 새 프로젝트를 만들고 Root Directory를 `epub`으로 정합니다. 서비스 구성은 `vercel.json`에 있습니다.
2. 환경 변수 `SUPABASE_URL`, `SUPABASE_KEY`를 넣습니다.
3. 새 프로젝트의 Domains에 이펍 도메인을 등록합니다.
4. 희다 프로젝트에 환경 변수 `NEXT_PUBLIC_EPUB_URL`(예: `https://이펍도메인`)을 넣고 다시 배포합니다.

Vercel 함수는 요청 하나를 약 4.5MB까지만 받으므로, 그보다 큰 파일은 배포 환경에서 계정에 저장되지 않을 수 있습니다.

## 편집기 (`frontend/components/epub-studio/`)

- `EpubStudio.tsx`: 편집기를 화면에 붙였다 떼는 React 컴포넌트. 한 페이지에 하나만 둡니다.
- `studio.ts`: 편집기 엔진 / `template.ts`: 화면 틀 / `studio.css`: 스타일 / `api.ts`: 백엔드 호출
- 고치고 잠시 뒤 자동 저장합니다. 로그인하지 않았으면 그 브라우저(localStorage)에만 저장합니다.
