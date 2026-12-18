import random

from ..model.seoul_model import SeoulModel
from .allocation_strategy import AllocationStrategy


class GeneticStrategy(AllocationStrategy):
    # 유전 알고리즘: 여러 배분안(개체)을 만들고, 검거 개선 점수 합이 큰 안끼리 섞고(교차) 조금씩 바꾸며(돌연변이)
    # 세대를 거듭해 더 나은 배분안을 찾습니다. 모든 개체는 합계·최소·최대 조건을 항상 지킵니다.
    POPULATION_SIZE = 40
    GENERATIONS = 120
    ELITE_COUNT = 4
    TOURNAMENT_SIZE = 3
    MUTATION_RATE = 0.3
    SEED = 42  # 같은 입력이면 같은 결과가 나오도록 고정합니다.

    def __init__(self):
        pass

    def allocate(self, districts: list[SeoulModel], total_count: int, min_count: int, max_count: int) -> list[int]:
        rng = random.Random(self.SEED)
        count = len(districts)

        # 점수가 클수록 좋으므로 부호를 바꿔 작을수록 좋은 값으로 씁니다.
        def fitness(plan: list[int]) -> float:
            return -sum(self.arrest_gain(model, added) for model, added in zip(districts, plan))

        def random_plan() -> list[int]:
            return self.by_weights([rng.random() for _ in range(count)], total_count, min_count, max_count)

        def crossover(first: list[int], second: list[int]) -> list[int]:
            # 두 부모의 최소 대수 초과분을 평균 내 가중치로 쓰고, 조건에 맞게 다시 나눕니다.
            weights = [(a + b) / 2 - min_count + 1e-6 for a, b in zip(first, second)]
            return self.by_weights(weights, total_count, min_count, max_count)

        def mutate(plan: list[int]) -> list[int]:
            # 한 구에서 몇 대를 떼어 다른 구로 옮깁니다. 최소·최대를 넘지 않는 만큼만 옮깁니다.
            plan = plan[:]
            source, target = rng.sample(range(count), 2)
            movable = min(plan[source] - min_count, max_count - plan[target])
            if movable > 0:
                moved = rng.randint(1, max(1, movable // 2))
                plan[source] -= moved
                plan[target] += moved
            return plan

        def pick(population: list[list[int]], scores: list[float]) -> list[int]:
            contenders = rng.sample(range(len(population)), self.TOURNAMENT_SIZE)
            return population[min(contenders, key=lambda i: scores[i])]

        # 첫 세대에는 균등·범죄 비례 배분도 넣어 출발점을 다양하게 합니다.
        population = [
            self.by_weights([1.0] * count, total_count, min_count, max_count),
            self.by_weights([float(model.crime_count) for model in districts], total_count, min_count, max_count),
        ]
        population += [random_plan() for _ in range(self.POPULATION_SIZE - len(population))]

        for _ in range(self.GENERATIONS):
            scores = [fitness(plan) for plan in population]
            ranked = sorted(range(len(population)), key=lambda i: scores[i])
            next_population = [population[i] for i in ranked[: self.ELITE_COUNT]]
            while len(next_population) < self.POPULATION_SIZE:
                child = crossover(pick(population, scores), pick(population, scores))
                if rng.random() < self.MUTATION_RATE:
                    child = mutate(child)
                next_population.append(child)
            population = next_population

        return min(population, key=fitness)
