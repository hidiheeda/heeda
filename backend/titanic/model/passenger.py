import re


class Passenger:

    def __init__(
        self,
        passenger_id,
        survived,
        pclass,
        name,
        gender,
        age,
        sib_sp,
        parch,
        ticket,
        fare,
        cabin,
        embarked,
    ):
        self.passenger_id = passenger_id
        self.survived = survived
        self.pclass = pclass
        self.name = name
        self.gender = gender
        self.age = age
        self.sib_sp = sib_sp
        self.parch = parch
        self.ticket = ticket
        self.fare = fare
        self.cabin = cabin
        self.embarked = embarked

    # gender를 숫자로 바꿉니다. male은 1, female은 2입니다.
    def encode_gender(self):
        if self.gender == "male":
            return 1
        if self.gender == "female":
            return 2
        raise ValueError(f"알 수 없는 gender 값입니다: {self.gender}")

    # embarked(승선 항구)를 숫자로 바꿉니다. S는 1, C는 2, Q는 3입니다.
    # 승선 항구가 비어 있으면 S(1)로 봅니다.
    def encode_embarked(self):
        if self.embarked in ("", None, "S"):
            return 1
        if self.embarked == "C":
            return 2
        if self.embarked == "Q":
            return 3
        raise ValueError(f"알 수 없는 embarked 값입니다: {self.embarked}")

    # fare(요금) 범위 0 ~ 512.3292(train.csv 최댓값)를 같은 폭으로 3등분합니다.
    # 상(341.5528 이상)은 1, 중(170.7764 이상)은 2, 하(그 미만)는 3입니다.
    # 요금이 비어 있으면 가장 싼 등급인 하(3)로 봅니다.
    def encode_fare(self):
        if self.fare in ("", None):
            return 3
        max_fare = 512.3292
        fare = float(self.fare)
        if fare >= max_fare * 2 / 3:
            return 1
        if fare >= max_fare / 3:
            return 2
        return 3

    # age(나이)를 5단계로 나눕니다.
    # 유아기(0~12세)는 1, 청소년기(13~19세)는 2, 청년(20~39세)은 3, 중년(40~59세)은 4, 노년(60세 이상)은 5입니다.
    # 나이가 비어 있으면 0입니다.
    def encode_age(self):
        if self.age in ("", None):
            return 0
        age = float(self.age)
        if age < 13:
            return 1
        if age < 20:
            return 2
        if age < 40:
            return 3
        if age < 60:
            return 4
        return 5

    # name에서 타이틀(쉼표 뒤 ~ 첫 마침표 앞)을 꺼내 숫자로 바꿉니다.
    # Mr는 1, Miss(Mlle·Ms 포함)는 2, Mrs(Mme 포함)는 3, Master는 4,
    # 성직자(Rev)는 5, 의사·박사·군인(Dr·Major·Col·Capt)은 6,
    # 귀족(Don·Dona·Lady·Sir·the Countess·Jonkheer)은 7입니다.
    def encode_title(self):
        match = re.search(r",\s*([^.]+)\.", self.name)
        title = match.group(1).strip() if match else ""
        if title == "Mr":
            return 1
        if title in ("Miss", "Mlle", "Ms"):
            return 2
        if title in ("Mrs", "Mme"):
            return 3
        if title == "Master":
            return 4
        if title == "Rev":
            return 5
        if title in ("Dr", "Major", "Col", "Capt"):
            return 6
        if title in ("Don", "Dona", "Lady", "Sir", "the Countess", "Jonkheer"):
            return 7
        raise ValueError(f"알 수 없는 타이틀입니다: {self.name}")


