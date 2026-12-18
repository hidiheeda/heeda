import json
from pathlib import Path

import folium
import pandas as pd

# 로컬 실습 전용입니다. folium은 requirements-ml.txt에 있어서 컨트롤러에서 불러오지 않습니다.
# 실행(backend 폴더에서): python -m seoul.service.map_service

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
GEO_PATH = DATA_DIR / "geo_data" / "seoul.json"
MERGE_PATH = DATA_DIR / "derived_data" / "_merge.csv"
POLICE_PATH = DATA_DIR / "police_station.csv"
MAP_PATH = DATA_DIR / "derived_data" / "seoul_map.html"

# _merge.csv에 없어서 범죄(2021년) ÷ 인구(2025년) × 10,000으로 계산합니다.
CRIME_RATE = "인구 1만 명당 범죄"

# 컬럼 → (지도에 보이는 이름, 값 표시 형식). 첫 번째가 처음에 보입니다.
INDICATORS = {
    "범죄": ("범죄 건수 (2021)", "{:,.0f}건"),
    CRIME_RATE: ("인구 1만 명당 범죄 (2021 범죄 ÷ 2025 인구)", "{:,.1f}건"),
    "검거": ("검거 건수 (2021)", "{:,.0f}건"),
    "cctv": ("CCTV 수 (2025)", "{:,.0f}대"),
    "인구": ("인구 (2025)", "{:,.0f}명"),
}

# 낮음 → 높음. 25개 구를 값 순서로 다섯 구씩 나눠 칠합니다(5분위).
REDS = ["#fdeadb", "#f5b799", "#e0705a", "#b5303a", "#6b1320"]

STYLE = """
<style>
    .leaflet-container { font-family: "Malgun Gothic", sans-serif; }
    .leaflet-interactive:focus { outline: none; }
    .police-dot { box-sizing: border-box; border-radius: 50%; background: #222; border: 1.5px solid #fff; }
    .map-legend { position: fixed; left: 12px; bottom: 24px; z-index: 1000; padding: 10px 12px;
        border-radius: 6px; background: rgb(255 255 255 / 92%); box-shadow: 0 1px 4px rgb(0 0 0 / 30%);
        font: 13px/1.6 "Malgun Gothic", sans-serif; color: #222; }
    .map-legend .scale { display: flex; align-items: center; gap: 4px; margin: 4px 0; }
    .map-legend i { width: 24px; height: 13px; }
</style>
"""


class MapService():

    def __init__(self):
        pass

    # 자치구 경계에 _merge.csv 값을 칠한 지도를 HTML 파일로 저장합니다.
    @staticmethod
    def save_map() -> Path:
        frame = pd.read_csv(MERGE_PATH).set_index("구")
        frame[CRIME_RATE] = frame["범죄"] / frame["인구"] * 10_000
        geo = json.loads(GEO_PATH.read_text(encoding="utf-8-sig"))
        names = {feature["properties"]["name"] for feature in geo["features"]}
        if names != set(frame.index):
            raise ValueError(f"경계와 _merge.csv의 구 이름이 다릅니다: {names ^ set(frame.index)}")

        # 마우스를 올렸을 때 보여 줄 값을 경계 데이터에 붙입니다(원본 파일은 바꾸지 않습니다).
        for feature in geo["features"]:
            row = frame.loc[feature["properties"]["name"]]
            for column, (_, form) in INDICATORS.items():
                feature["properties"][column] = form.format(row[column])

        seoul_map = folium.Map(location=[37.56, 126.99], zoom_start=11, tiles=None)
        # control=False: 배경 지도는 지표를 고르는 목록에 넣지 않습니다.
        folium.TileLayer("Esri.WorldGrayCanvas", control=False).add_to(seoul_map)
        for order, (column, (label, _)) in enumerate(INDICATORS.items()):
            MapService._add_indicator(seoul_map, geo, frame[column], label, show=order == 0)
        MapService._add_police_stations(seoul_map, frame)
        folium.LayerControl(collapsed=False).add_to(seoul_map)
        MapService._add_legend(seoul_map)
        seoul_map.save(str(MAP_PATH))
        return MAP_PATH

    @staticmethod
    def _add_indicator(
        seoul_map: folium.Map, geo: dict, values: pd.Series, label: str, show: bool
    ) -> None:
        levels = pd.qcut(values, len(REDS), labels=False)
        layer = folium.FeatureGroup(name=label, overlay=False, show=show)
        folium.GeoJson(
            geo,
            style_function=lambda feature: {
                "fillColor": REDS[levels[feature["properties"]["name"]]],
                "fillOpacity": 0.8,
                "color": "#ffffff",
                "weight": 1.5,
            },
            highlight_function=lambda _: {"color": "#222222", "weight": 2.5},
            tooltip=folium.GeoJsonTooltip(
                fields=["name", *INDICATORS],
                aliases=["구", *(name for name, _ in INDICATORS.values())],
            ),
        ).add_to(layer)
        layer.add_to(seoul_map)

    # _merge.csv에 있는 경찰서 위치(구마다 한 곳)를 점으로 찍습니다. 이름은 같은 좌표의 원본에서 찾습니다.
    @staticmethod
    def _add_police_stations(seoul_map: folium.Map, frame: pd.DataFrame) -> None:
        stations = pd.read_csv(POLICE_PATH).merge(
            frame[["위도", "경도"]], left_on=["latitude", "longitude"], right_on=["위도", "경도"]
        )
        if len(stations) != len(frame):
            raise ValueError("_merge.csv의 경찰서 위치가 police_station.csv와 다릅니다.")
        layer = folium.FeatureGroup(name="경찰서 위치")
        for station in stations.itertuples():
            folium.Marker(
                [station.latitude, station.longitude],
                icon=folium.DivIcon(class_name="police-dot", icon_size=(10, 10), icon_anchor=(5, 5)),
                tooltip=station.station_name,
            ).add_to(layer)
        layer.add_to(seoul_map)

    @staticmethod
    def _add_legend(seoul_map: folium.Map) -> None:
        colors = "".join(f'<i style="background:{color}"></i>' for color in REDS)
        legend = (
            '<div class="map-legend"><b>선택한 지표 (5분위)</b>'
            f'<div class="scale">낮음 {colors} 높음</div>구를 가리키면 모든 값이 보입니다.</div>'
        )
        root = seoul_map.get_root()
        root.header.add_child(folium.Element(STYLE))
        root.html.add_child(folium.Element(legend))


if __name__ == "__main__":
    print(MapService.save_map())
