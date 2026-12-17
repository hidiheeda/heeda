import os

import httpx
import pandas as pd
from fastapi import HTTPException

GEOCODE_URL = "https://maps.googleapis.com/maps/api/geocode/json"

# 서울의 경찰서 31곳과 주소 (경찰청 전국경찰관서안내, 2026-12-17 확인)
# 이름으로 검색하면 버스 정류장이나 옛 청사가 나오는 곳이 있어 주소로 검색
POLICE_STATIONS = {
    "중부": "서울특별시 중구 퇴계로 67",
    "종로": "서울특별시 종로구 인사동5길 41",
    "남대문": "서울특별시 중구 한강대로 410",
    "서대문": "서울특별시 서대문구 충정로 13",
    "혜화": "서울특별시 종로구 종로 375",
    "용산": "서울특별시 용산구 원효로89길 24",
    "성북": "서울특별시 성북구 보문로 170",
    "동대문": "서울특별시 동대문구 약령시로21길 29",
    "마포": "서울특별시 마포구 마포대로 183",
    "영등포": "서울특별시 영등포구 국회대로 608",
    "성동": "서울특별시 성동구 왕십리광장로 9",
    "동작": "서울특별시 동작구 노량진로 148",
    "광진": "서울특별시 광진구 자양로 167",
    "서부": "서울특별시 은평구 진흥로 58",
    "강북": "서울특별시 강북구 오패산로 406",
    "금천": "서울특별시 금천구 시흥대로73길 50",
    "중랑": "서울특별시 중랑구 신내역로3길 40-10",
    "강남": "서울특별시 강남구 테헤란로114길 11",
    "관악": "서울특별시 관악구 관악로5길 33",
    "강서": "서울특별시 강서구 화곡로 308",
    "강동": "서울특별시 강동구 성내로 57",
    "종암": "서울특별시 성북구 화랑로7길 32",
    "구로": "서울특별시 구로구 새말로 97",
    "서초": "서울특별시 서초구 반포대로 179",
    "양천": "서울특별시 양천구 목동동로 99",
    "송파": "서울특별시 송파구 중대로 221",
    "노원": "서울특별시 노원구 노원로 283",
    "방배": "서울특별시 서초구 방배천로 54",
    "은평": "서울특별시 은평구 연서로 365",
    "도봉": "서울특별시 도봉구 노해로 403",
    "수서": "서울특별시 강남구 개포로 617",
}


class GmapService():

    def __init__(self):
        pass

    def extract_police_station(self) -> pd.DataFrame:
        # 경찰서 위치 좌표 추출
        api_key = os.getenv("GOOGLE_MAPS_API_KEY", "").strip()
        if not api_key:
            raise HTTPException(status_code=500, detail="구글 지도 API 키가 설정되지 않았습니다.")

        rows = []
        with httpx.Client(timeout=10.0) as client:
            for name, station_address in POLICE_STATIONS.items():
                station_name = f"서울{name}경찰서"
                place = self._geocode(client, station_address, api_key)
                address = place["formatted_address"]
                location = place["geometry"]["location"]
                rows.append(
                    {
                        "station_name": station_name,
                        "address": address,
                        # 주소에서 "강남구"처럼 구로 끝나는 단어가 자치구
                        "district": next(
                            (word for word in address.split() if word.endswith("구")), None
                        ),
                        "latitude": location["lat"],
                        "longitude": location["lng"],
                    }
                )
        return pd.DataFrame(rows)

    @staticmethod
    def _geocode(client: httpx.Client, query: str, api_key: str) -> dict:
        try:
            response = client.get(
                GEOCODE_URL,
                params={"address": query, "language": "ko", "key": api_key},
            )
            data = response.json()
        except (httpx.HTTPError, ValueError):
            raise HTTPException(status_code=502, detail="구글 지도에 연결할 수 없습니다.") from None

        # 구글은 키 오류나 검색 실패도 200으로 응답하므로 status를 확인
        if data.get("status") != "OK":
            raise HTTPException(
                status_code=502,
                detail=f"{query}의 위치를 찾지 못했습니다. ({data.get('status')})",
            )
        return data["results"][0]
