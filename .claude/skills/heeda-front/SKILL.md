---
name: heeda-front
description: "프론트엔드 서버 실행 명령"
disable-model-invocation: true
---
```
cd frontend
npm ci
npm run dev
```

## 필수 규칙 (must)
- 반드시 프로젝트 루트에서 시작해 frontend 디렉터리로 이동한 뒤 실행한다. frontend 폴더가 없으면 즉시 멈추고 보고한다.
- 세 명령을 위 순서대로 실행한다. 순서를 바꾸거나 단계를 건너뛰지 않는다.
- npm ci가 실패하면(package-lock.json 없음, package.json과 불일치 등) npm install로 대체하지 않는다. 에러 출력을 그대로 보고하고 멈춘다.
- package.json, package-lock.json, .env* 파일은 절대 수정하거나 새로 만들지 않는다.
- npm audit fix, 의존성 업그레이드, 패키지 추가·삭제를 임의로 하지 않는다.
- .nvmrc 또는 package.json의 engines.node가 있으면 현재 node -v와 비교하고, 맞지 않으면 실행 전에 보고한다.
- npm run dev는 종료되지 않는 프로세스이므로 백그라운드로 실행하고, 출력에서 접속 주소(예: http://localhost:5173)를 확인해 보고한다.
- 포트가 이미 사용 중이면 기존 프로세스를 임의로 종료하지 않는다. 어떤 프로세스가 점유 중인지 보고하고 사용자 확인을 받는다.
- 실행이 끝나면 "되는 것 / 안 되는 것 / 다음 할 일"을 3줄로 보고한다.