"""CSV 컬럼별 자료형, 결측치, 고유값, 이상치 후보를 출력한다. 표준 라이브러리만 쓴다."""
import argparse
import csv
import math
import statistics
import sys
from collections import Counter

# 빈 값 대신 쓰였을 수 있는 표기. 실제 값일 수도 있어 결측치로 세지 않고 알리기만 한다.
SUSPECT_MISSING = {"na", "n/a", "nan", "null", "none", "?", "-"}


def read_csv(path):
    for encoding in ("utf-8-sig", "cp949"):
        try:
            with open(path, encoding=encoding, newline="") as file:
                reader = csv.DictReader(file)
                rows = list(reader)
            break
        except UnicodeDecodeError:
            continue
    else:
        sys.exit(f"인코딩을 알 수 없습니다(utf-8, cp949 모두 실패): {path}")
    if not rows:
        sys.exit(f"데이터 행이 없습니다: {path}")
    broken = sum(None in row or None in row.values() for row in rows)
    if broken:
        sys.exit(f"컬럼 수가 머리글과 다른 행이 {broken}개 있습니다: {path}")
    return reader.fieldnames, rows


def get_known(rows, name):
    return [row[name].strip() for row in rows if row[name].strip() != ""]


def to_number(text):
    try:
        number = float(text)
    except ValueError:
        return None
    return number if math.isfinite(number) else None


def infer_type(values):
    if not values:
        return "모두 빈 값"
    numbers = [to_number(value) for value in values]
    if None in numbers:
        return "문자열"
    # 007 같은 값은 숫자로 바꾸면 앞자리 0이 사라진다.
    if any(len(v) > 1 and v[0] == "0" and v.isdigit() for v in values):
        return "문자열"
    return "정수" if all(number.is_integer() for number in numbers) else "실수"


def describe_missing(rows, name):
    count = len(rows) - len(get_known(rows, name))
    return f"{count}건 · {count / len(rows) * 100:.2f}%"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("train")
    parser.add_argument("--test")
    parser.add_argument("--target")
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")

    names, train = read_csv(args.train)
    test_names, test = read_csv(args.test) if args.test else ([], [])
    if args.target and args.target not in names:
        sys.exit(f"정답 컬럼이 없습니다: {args.target} (컬럼: {', '.join(names)})")

    print(f"학습 {len(train)}행, {len(names)}개 컬럼" + (f" / 테스트 {len(test)}행" if test else ""))
    duplicates = len(train) - len({tuple(row.values()) for row in train})
    if duplicates:
        print(f"완전히 같은 행: {duplicates}개")

    for name in names:
        values = get_known(train, name)
        counts = Counter(values)
        data_type = infer_type(values)
        print(f"\n[{name}]" + (" (정답)" if name == args.target else ""))
        print(f"  자료형: {data_type} / 고유값: {len(counts)}개")
        print(f"  결측: 학습 {describe_missing(train, name)}", end="")
        if test:
            in_test = name in test_names
            print(f" / 테스트 {describe_missing(test, name) if in_test else '컬럼 없음'}", end="")
        print()
        if not values:
            continue

        if data_type in ("정수", "실수"):
            numbers = [float(value) for value in values]
            print(
                f"  최소 {min(numbers):g} / 평균 {statistics.mean(numbers):g} / "
                f"중앙값 {statistics.median(numbers):g} / 최대 {max(numbers):g}"
            )
            if len(numbers) > 1:
                q1, _, q3 = statistics.quantiles(numbers, n=4, method="inclusive")
                low, high = q1 - (q3 - q1) * 1.5, q3 + (q3 - q1) * 1.5
                count = sum(number < low or number > high for number in numbers)
                print(f"  IQR 1.5배 밖: {count}건 ({low:.4f} 미만 · {high:.4f} 초과)")
        print("  많은 값: " + ", ".join(f"{v[:30]}({c})" for v, c in counts.most_common(5)))

        if len(counts) == 1:
            print("  ! 값이 하나뿐입니다.")
        elif len(counts) == len(values) and data_type != "실수":
            print("  ! 모든 값이 다릅니다. 번호나 이름일 수 있습니다.")
        suspects = {v: c for v, c in counts.items() if v.lower() in SUSPECT_MISSING}
        if suspects:
            print(f"  ! 결측치를 뜻할 수 있는 값: {suspects}")
        if name in test_names and data_type == "문자열" and len(counts) <= 50:
            unseen = sorted(set(get_known(test, name)) - set(counts))
            if unseen:
                print(f"  ! 테스트에만 있는 값: {unseen[:10]}")


if __name__ == "__main__":
    main()
