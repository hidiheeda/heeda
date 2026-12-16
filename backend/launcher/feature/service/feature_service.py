import csv
import re
import zipfile
from collections.abc import AsyncIterator
from datetime import datetime, time
from io import BytesIO, StringIO
from pathlib import Path
from typing import Any

import openpyxl
import xlrd
from fastapi import HTTPException

# 올린 파일을 저장하는 폴더: backend/launcher/feature/data
DATA_DIR = Path(__file__).resolve().parent.parent / "data"
# Next.js가 요청을 10MB까지만 넘겨주므로 그에 맞춥니다.
MAX_FILE_BYTES = 10 * 1024 * 1024

# .xlsx는 압축 파일이라, 풀었을 때 지나치게 커지는 파일을 막습니다.
MAX_UNZIPPED_BYTES = 200 * 1024 * 1024

# 미리보기로 보내는 최대 행과 열 개수
PREVIEW_ROW_COUNT = 20
PREVIEW_COLUMN_COUNT = 100

# 예전 엑셀(.xls) 파일의 앞부분
XLS_SIGNATURE = b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"

# 폴더를 벗어나거나 윈도우에서 쓸 수 없는 파일 이름을 막습니다.
FORBIDDEN_CHARS = re.compile(r'[<>:"/\\|?*\x00-\x1f]')
RESERVED_NAMES = re.compile(r"(con|prn|aux|nul|com\d|lpt\d)(\..*)?", re.IGNORECASE)


class FeatureService:

    # 너무 큰 파일은 끝까지 받지 않고 중단합니다.
    @staticmethod
    async def read_limited(chunks: AsyncIterator[bytes]) -> bytes:
        data = bytearray()
        async for chunk in chunks:
            data += chunk
            if len(data) > MAX_FILE_BYTES:
                raise HTTPException(status_code=413, detail="파일은 10MB까지 올릴 수 있습니다.")
        return bytes(data)

    # 저장하지 않고 검사만 한 뒤 앞부분을 돌려줍니다. 검사 기준은 save_file과 같습니다.
    @staticmethod
    def preview_file(file_name: str, data: bytes) -> dict[str, int | list]:
        _, csv_data = FeatureService._check_file(file_name, data)
        rows = FeatureService._read_csv(data if csv_data is None else csv_data)
        column_count = max(len(row) for row in rows)
        rows = [row + [""] * (column_count - len(row)) for row in rows]
        return {
            "row_count": len(rows) - 1,
            "column_count": column_count,
            # 이름이 없는 열은 pandas처럼 "Unnamed: 번호"로 표시합니다.
            "columns": [
                name.strip() or f"Unnamed: {index}"
                for index, name in enumerate(rows[0][:PREVIEW_COLUMN_COUNT])
            ],
            "preview_rows": [
                row[:PREVIEW_COLUMN_COUNT] for row in rows[1:PREVIEW_ROW_COUNT + 1]
            ],
        }

    @staticmethod
    def save_file(file_name: str, data: bytes) -> dict[str, int | str | None]:
        path, csv_data = FeatureService._check_file(file_name, data)

        try:
            DATA_DIR.mkdir(parents=True, exist_ok=True)
            saved_name = FeatureService._write_new(path, data)
            csv_name = None
            if csv_data is not None:
                csv_path = Path(saved_name).with_suffix(".csv")
                csv_name = FeatureService._write_new(csv_path, csv_data)
        except OSError:
            raise HTTPException(status_code=500, detail="파일을 저장하지 못했습니다.")
        return {"file_name": saved_name, "size": len(data), "csv_file_name": csv_name}

    # 파일 이름과 내용을 검사하고, 엑셀이면 첫 번째 시트로 만든 CSV도 돌려줍니다.
    @staticmethod
    def _check_file(file_name: str, data: bytes) -> tuple[Path, bytes | None]:
        file_name = file_name.strip()
        if FORBIDDEN_CHARS.search(file_name) or RESERVED_NAMES.fullmatch(file_name):
            raise HTTPException(status_code=422, detail="파일 이름이 올바르지 않습니다.")
        path = Path(file_name)
        suffix = path.suffix.lower()
        if suffix not in (".csv", ".xlsx", ".xls"):
            raise HTTPException(status_code=415, detail="CSV와 엑셀 파일만 올릴 수 있습니다.")
        if not data.strip():
            raise HTTPException(status_code=422, detail="빈 파일입니다.")
        if not FeatureService._matches_format(suffix, data):
            raise HTTPException(
                status_code=422,
                detail="파일 내용이 확장자와 맞지 않거나 암호가 걸려 있습니다.",
            )

        # 읽을 수 없는 엑셀이면 원본도 저장하지 않도록 CSV를 먼저 만듭니다.
        csv_data = None if suffix == ".csv" else FeatureService._excel_to_csv(suffix, data)
        return path, csv_data

    # 공공데이터 CSV에 많은 CP949도 읽습니다. 빈 줄은 뺍니다.
    @staticmethod
    def _read_csv(data: bytes) -> list[list[str]]:
        for encoding in ("utf-8-sig", "cp949"):
            try:
                text = data.decode(encoding)
                break
            except UnicodeDecodeError:
                continue
        else:
            raise HTTPException(
                status_code=422,
                detail="글자를 읽을 수 없습니다. UTF-8이나 CP949로 저장한 CSV를 골라 주세요.",
            )
        try:
            rows = [row for row in csv.reader(StringIO(text, newline="")) if row]
        except csv.Error:
            raise HTTPException(status_code=422, detail="CSV 파일을 읽을 수 없습니다.")
        if not rows:
            raise HTTPException(status_code=422, detail="빈 파일입니다.")
        return rows

    # 확장자만 바꾼 파일을 거릅니다. 암호가 걸린 .xlsx는 zip이 아니라서 여기서 걸립니다.
    @staticmethod
    def _matches_format(suffix: str, data: bytes) -> bool:
        if suffix == ".csv":
            return b"\x00" not in data
        if suffix == ".xls":
            return data.startswith(XLS_SIGNATURE)
        try:
            with zipfile.ZipFile(BytesIO(data)) as workbook:
                unzipped = sum(item.file_size for item in workbook.infolist())
                return (
                    "xl/workbook.xml" in workbook.namelist()
                    and unzipped <= MAX_UNZIPPED_BYTES
                )
        except zipfile.BadZipFile:
            return False

    # 첫 번째 시트를 그대로 CSV로 옮깁니다. 제목 합치기 같은 정리는 하지 않습니다.
    @staticmethod
    def _excel_to_csv(suffix: str, data: bytes) -> bytes:
        try:
            read_rows = FeatureService._read_xls if suffix == ".xls" else FeatureService._read_xlsx
            rows = [[FeatureService._to_text(value) for value in row] for row in read_rows(data)]
        except Exception:
            # 손상된 엑셀은 패키지마다 다른 종류의 오류를 내므로 모두 같은 안내로 바꿉니다.
            raise HTTPException(
                status_code=422,
                detail="엑셀 파일을 읽을 수 없습니다. 손상되었거나 암호가 걸려 있는지 확인해 주세요.",
            )

        # 시트 끝의 빈 줄은 뺍니다.
        while rows and not any(rows[-1]):
            rows.pop()
        if not rows:
            raise HTTPException(status_code=422, detail="엑셀의 첫 번째 시트가 비어 있습니다.")

        text = StringIO(newline="")
        csv.writer(text).writerows(rows)
        # 엑셀에서 열어도 한글이 깨지지 않도록 BOM을 붙입니다.
        return text.getvalue().encode("utf-8-sig")

    @staticmethod
    def _read_xlsx(data: bytes) -> list[list[Any]]:
        workbook = openpyxl.load_workbook(BytesIO(data), read_only=True, data_only=True)
        try:
            sheet = workbook.worksheets[0]
            # 파일에 적힌 시트 크기가 틀린 경우가 있어서 실제 내용을 기준으로 읽습니다.
            sheet.reset_dimensions()
            rows = [list(row) for row in sheet.iter_rows(values_only=True)]
        finally:
            workbook.close()
        width = max((len(row) for row in rows), default=0)
        return [row + [None] * (width - len(row)) for row in rows]

    @staticmethod
    def _read_xls(data: bytes) -> list[list[Any]]:
        workbook = xlrd.open_workbook(file_contents=data)
        sheet = workbook.sheet_by_index(0)
        return [
            [FeatureService._xls_value(cell, workbook.datemode) for cell in sheet.row(index)]
            for index in range(sheet.nrows)
        ]

    # .xls는 날짜, 참/거짓, 오류도 숫자로 들어 있어서 종류에 맞게 되돌립니다.
    @staticmethod
    def _xls_value(cell: xlrd.sheet.Cell, datemode: int) -> Any:
        if cell.ctype == xlrd.XL_CELL_DATE:
            if 0 <= cell.value < 1:
                return time(*xlrd.xldate_as_tuple(cell.value, datemode)[3:])
            return xlrd.xldate_as_datetime(cell.value, datemode)
        if cell.ctype == xlrd.XL_CELL_BOOLEAN:
            return bool(cell.value)
        if cell.ctype == xlrd.XL_CELL_ERROR:
            return xlrd.error_text_from_code.get(cell.value, "")
        return cell.value

    @staticmethod
    def _to_text(value: Any) -> str:
        if value is None:
            return ""
        if isinstance(value, float) and value.is_integer():
            return str(int(value))
        if isinstance(value, datetime) and value.time() == time():
            return value.date().isoformat()
        return str(value)

    # 같은 이름이 있으면 덮어쓰지 않고 "이름 (1).csv"처럼 번호를 붙입니다.
    @staticmethod
    def _write_new(path: Path, data: bytes) -> str:
        number = 0
        while True:
            name = f"{path.stem} ({number}){path.suffix}" if number else path.name
            try:
                with open(DATA_DIR / name, "xb") as file:
                    file.write(data)
                return name
            except FileExistsError:
                number += 1
