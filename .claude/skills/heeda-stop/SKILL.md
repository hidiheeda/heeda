---
name: heeda-stop
description: 백엔드(8080)와 프론트엔드(5173) 서버를 종료한다. 종료 전에 깃 스킬 사용 여부를 반드시 묻는다.
---
## 필수 규칙
- 종료 작업을 시작하기 전에 반드시 아래 문구를 출력하고 사용자의 답을 기다린다.
  > 종료하기 전에 확인할게요. 오늘 작업을 `/heeda-git`으로 커밋·푸시하셨나요?
- "안 했다"고 답하면 아래 선택지를 보여주고 고른 대로 진행한다.
  1. **커밋하고 종료**: `heeda-git` 스킬의 명령을 그대로 실행해 커밋·푸시한 뒤, 성공하면 바로 종료 순서로 넘어간다. 커밋이나 푸시가 실패하면 종료하지 않고 오류를 보고한다.
  2. **커밋 없이 종료**: 바로 종료 순서로 넘어간다.
  3. **취소**: 아무것도 하지 않는다.

## 종료 순서
1. 이 세션에서 `heeda-back`/`heeda-front`를 백그라운드 작업으로 띄웠다면 그 작업을 먼저 중지한다.
2. 아직 8080·5173 포트를 쓰는 프로세스가 있으면 PowerShell로 하위 프로세스까지 함께 종료한다.
   같은 포트에 서버가 여러 개 떠 있으면 한 번에 하나만 잡힐 수 있으므로, 포트가 빌 때까지 반복한다(최대 5번).

```
for ($i = 1; $i -le 5; $i++) {
  $pids = Get-NetTCPConnection -LocalPort 8080,5173 -State Listen -ErrorAction SilentlyContinue |
    Select-Object -ExpandProperty OwningProcess -Unique
  if (-not $pids) { break }
  $pids | ForEach-Object { taskkill /PID $_ /T /F }
}
```

3. 두 포트가 비었는지 확인하고 결과를 보고한다. 아무것도 출력되지 않으면 정상 종료된 것이다.
   5번 반복해도 남아 있으면 해당 PID와 실행 명령을 사용자에게 보여주고 멈춘다.

```
Get-NetTCPConnection -LocalPort 8080,5173 -State Listen -ErrorAction SilentlyContinue
```
