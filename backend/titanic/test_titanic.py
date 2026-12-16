from .service.titanic_service import TitanicService


class TestTitanic:
    # 전처리 후 알고리즘별 정확도(5겹 교차 검증 평균)까지만 확인합니다. 제출(submit)은 하지 않습니다.
    def test_titanic(self):
        service = TitanicService()
        service.preprocess()
        scores = service.learning()

        for name, score in sorted(scores.items(), key=lambda item: item[1], reverse=True):
            print(f"{name}: {score:.4f}")

        assert len(scores) == len(service.strategies)
        assert all(0 <= score <= 1 for score in scores.values())
        assert service.predictions is None


# 실행: backend 폴더에서 python -m titanic.test_titanic
if __name__ == "__main__":
    TestTitanic().test_titanic()
