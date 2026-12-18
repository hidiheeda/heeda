# 파일명·클래스명 규칙

## 대상
- 새로 만드는 Python 파일(snake_case 파일명)에 적용한다.
- 제외: `*_controller.py`, `__init__.py`

## 규칙
- 파일명(확장자 제외)을 PascalCase로 바꾼 이름을 클래스명으로 한다.
  - `allocation_builder.py` → `AllocationBuilder`
  - `equal_strategy.py` → `EqualStrategy`
  - `seoul_service.py` → `SeoulService`
- 기본 내용은 `__init__`만 두고 본문은 `pass`로 한다.

```python
class AllocationBuilder:
    def __init__(self):
        pass
```

- 파일을 만들 때 위 뼈대를 함께 만든다. 파일만 따로 비워 두지 않는다.
- 그 밖의 코드(메서드, import, 로직)는 사용자가 승인할 때만 추가한다.

## 이미 있는 빈 파일
- 대상 파일 중 이미 만들어져 있지만 비어 있는(0바이트) 파일을 발견하면 묻지 않고 바로 위 뼈대를 채운다. 사용자가 미리 "예"로 승인했다.
- 채운 뒤에는 어떤 파일에 어떤 클래스명을 넣었는지 보고한다.
- 내용이 있는 파일, `*_controller.py`, `__init__.py`는 이때도 건드리지 않는다.

#프롬 원문
naming-convention.md *-controller.py는 제외한 나머지 파일은 스네이크바 파일명에서 앞의 파일명을 파스칼 표기법으로 클래스명을 주고, 디폴트로 __init__을 pass로 만든다. 추가 코딩은 승인할 때만 진행한다. 이 작업은 파일을 만들고 엔터를 누르면 파일 생성과 동시에 일어난다.