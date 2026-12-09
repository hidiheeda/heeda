---
name: heeda-git
description: 변경 사항을 "날짜_업데이트횟수_업데이트내용" 형식의 메시지로 커밋하고 푸시한다. 업데이트 내용은 변경 사항을 보고 Claude가 요약해 붙인다.
disable-model-invocation: true
---
Bash로 실행한다. 프로젝트 루트(`C:\Users\hi\Documents\heeda`)에서 실행한다.

1. 스테이징하고 무엇이 바뀌었는지 확인한다.

```
cd /c/Users/hi/Documents/heeda
git add .
git status --short
git diff --cached --stat
```

2. 변경 내용을 보고 업데이트 내용을 한 줄로 요약한 뒤 커밋·푸시한다. `<업데이트내용>`만 바꿔 넣는다.

```
d=$(date +%Y-%m-%d)
n=$(( $(git log --since="$d 00:00" --oneline | wc -l) + 1 ))
git commit -m "${d}_${n}_<업데이트내용>"
git push
```

## 필수 규칙 (must)
- 커밋 메시지는 "[날짜]_[업데이트횟수]_[업데이트내용]" 형식이다. 예: `2026-12-09_6_프론트엔드 Next.js 전환 및 ESLint 도입`
- 업데이트횟수는 오늘 0시 이후 커밋 수 + 1이다. 메시지 형식과 상관없이 오늘 만든 모든 커밋을 센다.
- 업데이트 내용은 스테이징된 변경 사항(`git diff --cached`)을 근거로 한국어 한 줄(50자 이내)로 쓴다. 실제로 바뀌지 않은 내용을 적지 않는다.
- 변경이 여러 갈래면 가장 큰 변경 1~2개를 쉼표로 묶어 쓴다.
- 스테이징 목록에 빌드 부산물(`.next/`, `*.tsbuildinfo`, `dist/` 등)이나 의도치 않은 파일이 있으면 커밋 전에 사용자에게 보고한다.
- 스테이징할 변경이 없으면 커밋하지 않고 그렇게 보고한다.
- 커밋 후 `git log --oneline -1`로 메시지를 확인하고, 푸시 결과와 함께 보고한다.
