---
name: heeda-mvc
description: 백엔드(FastAPI)에 새 기능의 MVC 뼈대(controller, model, service)를 만들고 main.py에 라우터를 등록한다. 사용자가 /heeda-mvc <기능명>을 입력하거나 새 백엔드 기능의 컨트롤러·모델·서비스 폴더를 만들어 달라고 할 때 사용한다.
---
# MVC 뼈대 만들기

사용법: `/heeda-mvc <기능명>` (예: `/heeda-mvc book_review`)

## 이름 규칙
기능명은 영문 소문자 snake_case로 쓴다(`^[a-z][a-z0-9]*(_[a-z0-9]+)*$`).

| 자리표시자 | 형식 | `book_review`일 때 |
|---|---|---|
| `{{name}}` | snake_case | `book_review` |
| `{{Name}}` | PascalCase | `BookReview` |
| `{{path}}` | kebab-case | `book-review` |

## 순서
1. 기능명을 확인한다. 없으면 묻는다. 한글이거나 형식에 맞지 않으면 영문 이름을 제안하고 확인받는다.
2. `backend/<기능명>/`이 이미 있거나, 이름이 파이썬 예약어·표준 라이브러리·설치된 패키지와 겹치거나, `/{{path}}` 경로가 이미 쓰이고 있으면 멈추고 알린다. 덮어쓰지 않는다.
3. 이 스킬의 `templates/`를 읽고 자리표시자를 바꿔 아래 파일을 만든다.

   | 템플릿 | 만들 파일 |
   |---|---|
   | `controller/controller.py.tmpl` | `backend/{{name}}/controller/{{name}}_controller.py` |
   | `model/__init__.py.tmpl` | `backend/{{name}}/model/__init__.py` |
   | `model/model.py.tmpl` | `backend/{{name}}/model/{{name}}_model.py` |
   | `service/__init__.py.tmpl` | `backend/{{name}}/service/__init__.py` |
   | `service/service.py.tmpl` | `backend/{{name}}/service/{{name}}_service.py` |

   `__init__.py`는 빈 파일이다. 기존 기능과 같게 `controller/`와 기능 폴더에는 만들지 않는다.
4. `backend/main.py`에 두 줄을 추가한다. 다른 줄은 건드리지 않는다.
   - import 구역: `from {{name}}.controller.{{name}}_controller import router as {{name}}_router`
   - 다른 `router.include_router(...)` 옆, `app.include_router(router)`보다 위: `router.include_router({{name}}_router)`
5. 검증한다. 만든 파일에 `{{`가 남아 있지 않은지 보고, `venv` conda 환경으로 `backend`에서 `main`을 불러와 `app.openapi()["paths"]`에 `/{{path}}`와 `/api/{{path}}`가 있는지 확인한다. 실패하면 오류를 그대로 보고한다.
6. 만든 파일, `main.py` 변경 내용, 검증 결과를 보고하고, 요청·응답 필드와 서비스 로직을 채워야 한다고 알린다.

## 규칙
- Controller는 요청 수신, 입력 검증, Service 호출, 응답 반환만 한다. 비즈니스 로직과 데이터 매핑은 Service에 둔다.
- 요청·응답 필드는 영문 snake_case로 쓰고 Pydantic 모델로 정의한다.
- 템플릿의 `content`, `ok` 필드와 POST 메서드는 예시다. 사용자가 필드나 메서드를 알려줬으면 그에 맞게 바꾼다.
- 서비스는 구현 전까지 501을 돌려준다. 임의로 성공 응답으로 바꾸지 않는다.
- 뼈대만 만든다. Supabase 연동, 테이블, 프론트엔드 화면은 사용자가 요청했을 때만 만든다.
- 패키지를 설치하거나 커밋하지 않는다.
