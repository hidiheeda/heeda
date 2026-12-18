"""backend/에 새로 생긴 빈 .py 파일에 클래스 뼈대를 채웁니다.

규칙: .claude/rules/naming-convention.md
- 파일명(snake_case)을 PascalCase로 바꾼 이름이 클래스명이 됩니다.
- *_controller.py, __init__.py 는 건드리지 않습니다.
- 감시를 시작하기 전부터 있던 파일과 내용이 있는 파일은 건드리지 않습니다.

VS Code에서 이 폴더를 열면 tasks.json의 작업으로 자동 실행됩니다.
"""

import time
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
SKIP_DIRS = {"__pycache__", ".venv", "venv", "node_modules"}
POLL_SECONDS = 0.5

SKELETON = """class {class_name}:
    def __init__(self):
        pass
"""


def to_pascal_case(stem: str) -> str:
    return "".join(part.capitalize() for part in stem.split("_") if part)


def is_target(path: Path) -> bool:
    name = path.name
    if name == "__init__.py" or name.endswith(("_controller.py", "-controller.py")):
        return False
    return not any(part in SKIP_DIRS or part.startswith(".") for part in path.relative_to(BACKEND_DIR).parts[:-1])


def list_python_files() -> set[Path]:
    return {path for path in BACKEND_DIR.rglob("*.py") if is_target(path)}


def fill_skeleton(path: Path) -> None:
    # 파일을 만든 직후 바로 내용을 쓰는 경우가 있어 비어 있을 때만 채웁니다.
    if path.stat().st_size != 0:
        return
    class_name = to_pascal_case(path.stem)
    path.write_text(SKELETON.format(class_name=class_name), encoding="utf-8")
    print(f"[class-skeleton] {path.relative_to(BACKEND_DIR)} -> class {class_name}", flush=True)


def main() -> None:
    known_files = list_python_files()
    print(f"[class-skeleton] {BACKEND_DIR} 감시 시작", flush=True)
    while True:
        time.sleep(POLL_SECONDS)
        current_files = list_python_files()
        for path in current_files - known_files:
            try:
                fill_skeleton(path)
            except OSError as error:
                print(f"[class-skeleton] {path.name} 처리 실패: {error}", flush=True)
        known_files = current_files


if __name__ == "__main__":
    main()
