이 문서는 `heeda` 프로젝트에서 작업하는 AI 코딩 에이전트의 실행 하네스(Harness)입니다.
모든 작업은 아래 **데이터 흐름 불변 규칙**과 **카파시(Karpathy) 코딩 원칙**을 반드시 따릅니다.

---

## 1. 아키텍처 불변 규칙 (Data Flow Harness)

프론트엔드에서 입력된 모든 데이터와 Supabase에서 반환되는 모든 출력은 **반드시 백엔드(`backend/`)를 경유**해야 합니다.

```text
[Frontend (Next.js)]     ──(HTTP JSON)──▶  [Backend (FastAPI)]  ──(httpx + .env)──▶  [Supabase]
[Frontend (Next.js)]     ◀─(정제된 JSON)──  [Backend (FastAPI)]  ◀──(원시 응답)──────  [Supabase]
```

### 필수 준수 사항
1. **백엔드 단일 게이트웨이**
   - **입력**: 프론트엔드의 사용자 입력(로그인, 챗 질문, 저장/수정 요청 등)은 반드시 백엔드 API(`http://127.0.0.1:8080/...`)로 전송하고, 백엔드가 Pydantic 등으로 검증한 뒤 Supabase로 전달한다.
   - **출력**: Supabase의 인증 결과·조회 데이터·오류는 반드시 백엔드가 수신해 상태 코드와 JSON 스키마를 정규화한 후 프론트엔드로 반환한다.
2. **프론트엔드 직접 연동 금지**
   - `frontend/` 내 어떤 파일에서도 Supabase URL, API 키(`sb_*`, `VITE_SUPABASE_*`), `@supabase/supabase-js` 또는 Supabase REST/Auth 엔드포인트를 직접 참조·호출하지 않는다.
   - 백엔드의 명시적 승인 응답(`response.ok` 및 성공 페이로드) 없이 프론트엔드 상태만으로 로그인/저장 성공을 처리하지 않는다.
3. **시크릿 및 경계 보호**
   - Supabase URL과 키는 `backend/.env`에서만 `python-dotenv`로 로드한다.
   - 백엔드는 Supabase 원시 에러나 내부 키를 프론트엔드로 그대로 노출하지 않고, 클라이언트에 필요한 최소 정보만 반환한다.

---

## 2. 카파시 코딩 규칙 (Karpathy Coding Principles)

### 1) Think Before Coding (코딩 전 사고)
- 추측으로 구현하지 않는다. 요구사항, API 계약(요청/응답 필드, 실패 조건), Supabase 연동 대상(Auth vs 테이블)이 불명확하면 코드를 쓰기 전에 먼저 질문하거나 가정을 명시한다.
- 프론트엔드-백엔드-Supabase 경계에서 더 단순하거나 안전한 대안이 있으면 구현 전에 트레이드오프를 설명한다.

### 2) Simplicity First (단순성 우선)
- 현재 요청을 해결하는 최소한의 코드만 작성한다.
- 요청하지 않은 범용 추상화, 1회성 래퍼 클래스, 추측성 설정 옵션을 추가하지 않는다.
- "시니어 엔지니어가 보기에 과도하게 복잡한가?"를 기준으로 불필요한 복잡도를 제거한다.

### 3) Surgical Changes (외과적 수정)
- 요청과 직접 연결된 파일과 라인만 수정한다.
- 작업과 무관한 기존 코드, 주석, 스타일, 레이아웃을 임의로 리팩토링하지 않는다.
- 자신의 수정으로 인해 발생한 미사용 import, 변수, 죽은 코드만 정리한다.
- 수정 라인마다 "이 변경이 사용자의 요청과 아키텍처 불변 규칙에 직접 대응하는가?"를 확인한다.

### 4) Goal-Driven Execution (목표 중심 실행과 검증 루프)
- 모호한 지시를 **검증 가능한 완료 조건**으로 변환한 뒤 구현한다.
  - 예: "Supabase 승인 시에만 로그인 성공" → `(a) 유효 계정 승인 시 200 반환 및 화면 전환`, `(b) 미승인/오류 시 4xx/5xx 반환 및 로그인 화면 유지`
- 구현 후 아래 검증을 모두 통과할 때까지 완료로 간주하지 않는다.

---

## 3. 작업 완료 검증 체크리스트 (Verification Gate)

변경 사항을 마무리하기 전 아래 항목을 순서대로 확인한다.

1. **경계 위반 점검**
   - `frontend/`에 `supabase`, `sb_publishable`, `VITE_SUPABASE` 등 직접 연결 코드나 키가 없는지 확인한다.
   - `backend/`에서 모든 Supabase 요청/응답이 검증·정규화되어 반환되는지 확인한다.
2. **백엔드 검증** (`c:\Users\hi\Documents\heeda\backend`)
   - 실행 인터프리터: `C:\Users\hi\anaconda3\envs\venv\python.exe`
   - FastAPI `TestClient` 등으로 **정상 승인 경로**와 **거부/예외 경로(잘못된 입력, Supabase 거부, 연결 실패)**를 모두 검증한다.
3. **프론트엔드 검증** (`c:\Users\hi\Documents\heeda\frontend`)
   - `npm run build` (`next build`, 타입 검사 포함)가 오류 없이 종료(`exit code 0`)되는지 확인한다.
4. **정직한 보고**
   - 실제로 실행해 관찰한 파일 경로, 심볼명, 테스트 범위(실제 호출 vs 모킹), 명령 결과만 보고한다. 실행하지 않은 검증을 통과했다고 보고하지 않는다.

---

## 4. 기술 스택 및 코드 품질 불변 규칙

### 표준 기술 스택
- Framework: Next.js App Router
- Language: TypeScript
- UI: shadcn/ui
- CSS: Tailwind CSS
- Global State: Zustand
- Icon: Lucide React
- Backend: FastAPI
- Database / Auth: Supabase
- Package Manager: npm
- Linter: ESLint

### 기존 코드 리팩터링
- 기존 React/Vite 기반 프론트엔드를 Next.js App Router 기반으로 전환한다.
- 표준 기술 스택과 일치하지 않는 기존 코드는 리팩터링한다.
- 기존 UI 컴포넌트는 shadcn/ui와 Tailwind CSS 기반으로 전환한다.
- 클라이언트 전역 상태는 Zustand로 통합한다.
- 역할이 중복되는 기존 라이브러리는 대체 후 제거한다.
- 기존 서비스의 기능과 비즈니스 로직은 유지한다.
- FastAPI를 통한 Supabase 단일 게이트웨이 구조는 반드시 유지한다.
- 본 리팩터링은 외과적 수정 원칙의 승인된 예외로 적용하되, 전환에 필요한 범위만 변경한다.

### 의존성 통제
- 표준 기술 스택을 임의로 변경하지 않는다.
- 기존 표준 라이브러리와 컴포넌트를 우선 재사용한다.
- 표준 기술 스택으로 전환하는 데 필요한 의존성 설치 및 제거는 허용한다.
- 그 외 신규 라이브러리 설치 및 버전 변경은 사용자 승인을 받는다.
- shadcn/ui 공식 필수 의존성은 허용한다.
- MUI, Ant Design, Chakra UI, Bootstrap, Redux, Jotai, Recoil, MobX, styled-components 등 표준 기술과 역할이 중복되는 라이브러리의 설치 및 사용을 금지한다.

### 코드 품질 통제
- TypeScript strict 모드를 강제한다.
- 명시적 any 및 타입 검사 우회를 금지한다.
- ESLint Error 0, Warning 0을 강제한다.
- eslint-disable, @ts-ignore, @ts-nocheck 사용을 금지한다.
- 미사용 변수 및 import를 제거한다.
- React Hooks 규칙을 엄격하게 준수한다.
- ESLint 검사 대상에서 소스 파일을 임의로 제외하지 않는다.
- 오류 해결을 목적으로 검사 규칙을 완화하거나 비활성화하지 않는다.
- 하네스 및 품질 검증 설정을 사용자 승인 없이 변경하지 않는다.

### Next.js 개발 규칙
- Server Component를 우선 사용한다.
- 필요한 경우에만 Client Component를 사용한다.
- 지역 상태는 React 기본 기능으로 관리한다.
- 클라이언트 전역 상태는 Zustand로 관리한다.
- 모든 업무 데이터 및 인증 요청은 FastAPI를 경유한다.
- Next.js 내부에 FastAPI의 비즈니스 로직을 중복 구현하지 않는다.

### 작업 완료 검증
1. 미승인 의존성 및 금지 라이브러리 검사
2. ESLint Error 0, Warning 0 검사
3. TypeScript 타입 검사
4. Production Build 검사
5. 기존 기능 및 API 연동 회귀 검사

- 모든 검증을 통과해야 작업 완료로 판단한다.
- 검증하지 못한 항목은 사유와 함께 보고한다.
- 설정을 수정하여 코드를 통과시키지 않는다.
- 코드를 수정하여 설정을 통과시킨다.
