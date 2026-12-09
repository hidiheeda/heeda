Bash로 실행한다. 같은 날 두 번째 커밋부터는 날짜 뒤에 (2), (3)... 이 붙는다.

```
d=$(date +%Y-%m-%d)
n=$(git log --oneline --grep="^업데이트 $d" | wc -l)
if [ "$n" -eq 0 ]; then msg="업데이트 $d"; else msg="업데이트 $d ($((n+1)))"; fi
git add .
git commit -m "$msg"
git push
```
