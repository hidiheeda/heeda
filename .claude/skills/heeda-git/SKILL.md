---
name: heeda-git
description: 변경 사항을 "업데이트 날짜"로 커밋하고 푸시한다. 같은 날 두 번째부터 (2), (3)이 붙는다.
disable-model-invocation: true
---
Bash로 실행한다. 같은 날 두 번째 커밋부터는 날짜 뒤에 (2), (3)... 이 붙는다.

```
d=$(date +%Y-%m-%d)
n=$(git log --oneline --grep="^업데이트 $d" | wc -l)
if [ "$n" -eq 0 ]; then msg="업데이트 $d"; else msg="업데이트 $d ($((n+1)))"; fi
git add .
git commit -m "$msg"
git push
```

## 필수 규칙 (must)
- 커밋 메시지는 "업데이트 [날짜]" 형식으로 작성해야 한다.
- 같은 날 두 번째 커밋부터는 날짜 뒤에 (2), (3)... 이 붙어야 한다.//