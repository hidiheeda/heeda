export type Sex = "female" | "male";
export type AgeGroup = "child" | "adult" | "senior";
export type Pclass = "1" | "2" | "3";
export type Fate = "survived" | "died";

// 화면에 보이는 한글 이름입니다.
export const AGE_GROUP_LABEL: Record<AgeGroup, string> = { child: "어린이", adult: "청년", senior: "중노년" };
export const FATE_LABEL: Record<Fate, string> = { survived: "생존", died: "사망" };

type Passenger = { sex: Sex; ageGroup: AgeGroup; pclass: Pclass };
type Palette = Record<string, string>;
type Grid = (string | undefined)[][];

const SCENE_WIDTH = 41;
const SCENE_HEIGHT = 31;
const SPRITE_WIDTH = 19;
const BLACK = "#000000";
const WHITE = "#ffffff";
const HAIR = { child: "#c8702a", adult: "#5a3218", senior: "#c9ced6" };

// 글자 하나가 도트 하나입니다. 왼쪽 절반과 가운데 칸(10칸)만 적고 오른쪽은 대칭으로 채웁니다.
// "."은 투명, K는 검정, S는 피부, H는 머리카락, 나머지는 옷 색입니다. 바깥 외곽선은 자동으로 그립니다.
const HEAD_TOP = 6;
const HEADS: Record<Sex, Record<AgeGroup, string[]>> = {
  male: {
    child: [".....HHHHH", "....HHSHSH", "....HSSSSS", "....SSSSSS", "....SSSSSS", ".....SSSSS", "......KKKK"],
    adult: [".....HHHHH", "....HHHHSS", "....HSSSSS", "....SSSSSS", "....SSSSSS", ".....SSSSS", "......KKKK"],
    senior: [".....HHHHH", "....HHSSSS", "....HSSSSS", "....HSSSSS", "....HHSSSS", ".....HHHHH", "......KHHH"],
  },
  female: {
    child: ["....HHHHHH", "....HHHHHS", "....HSSSSS", ".HHRHSSSSS", ".HH.HSSSSS", ".HH..SSSSS", "......KKKK"],
    adult: ["....HHHHHH", "...HHHHHSS", "...HHSSSSS", "...HHSSSSS", "...HHSSSSS", "...HHSSSSS", "...HHKKKKK", "...HH.....", "...HH....."],
    senior: ["....HHHHHH", "...HHHHSSS", "..HHHSSSSS", "..HHHSSSSS", "..HHHSSSSS", "...HKSSSSS", "......KKKK"],
  },
};

// 객실 등급별 옷차림. 모자는 1번 줄, 몸은 13번 줄부터 그립니다.
const BODY_TOP = 13;
const CHILD_BODY_ROWS = [0, 1, 3, 5, 7];
const OUTFITS: Record<Sex, Record<Pclass, { hat: string[]; body: string[]; colors: Palette }>> = {
  male: {
    // 실크해트와 연미복
    "1": {
      hat: [".....AAAAA", ".....AAAAA", ".....AAAAA", ".....RRRRR", "...AAAAAAA"],
      body: ["......AAWR", ".....AKAWW", "....AAKAAW", "....W.KAAG", ".......PPP", ".......PPK", ".......PPK", ".......OOK"],
      colors: { A: "#474b66", W: WHITE, R: "#f5401d", G: "#f2be3a", P: "#7d8299", O: "#474b66" },
    },
    // 중산모와 조끼 양복
    "2": {
      hat: ["..........", "......BBBB", ".....BBBBB", ".....CCCCC", "...BBBBBBB"],
      body: ["......AAWC", ".....AKAWC", "....AAKABB", "....S.KABB", ".......PPP", ".......PPK", ".......PPK", ".......OOK"],
      colors: { A: "#a8703c", B: "#d19a5b", W: WHITE, C: "#2f7d4f", P: "#a8703c", O: "#6b3f1d" },
    },
    // 납작모자와 멜빵, 기운 바지
    "3": {
      hat: ["..........", "..........", "......BBBB", "....BBBBBB", "...BBBBBBB", "...CCCCCCC"],
      body: ["......AASS", ".....AKCAA", "....SSKCAA", "....S.KCAA", ".......PPP", ".......PPK", ".......QPK", ".......OOK"],
      colors: { A: "#efe3c4", B: "#8f9579", C: "#5f6650", P: "#4f7396", Q: "#e0a058", O: "#6b3f1d" },
    },
  },
  female: {
    // 챙 넓은 모자와 드레스, 진주 목걸이, 긴 장갑
    "1": {
      hat: ["..........", ".....AAAAA", ".....AAAAA", ".....GGGGG", "..AAAAAAAA", ".AAA......"],
      body: ["......AAWW", ".....AKAAA", "....WWKGGG", "....W.AAAB", ".....AAABB", "....AAABBB", "....AAABBB", "...GGGGGGG"],
      colors: { A: "#c22a5b", B: "#f58bb0", W: WHITE, G: "#f2be3a" },
    },
    // 밀짚모자와 블라우스, 치마
    "2": {
      hat: ["..........", ".....YYYYY", ".....YYYYY", ".....CCCCC", "..YYYYYYYY"],
      body: ["......WWWC", ".....WKWWC", "....WWKCCC", "....S.AAAA", ".....AAAAA", ".....AAAAA", "....AAAAAA", ".......OOK"],
      colors: { A: "#2f7fc4", C: "#0f45ad", W: WHITE, Y: "#f2be3a", O: "#6b3f1d" },
    },
    // 머릿수건과 앞치마
    "3": {
      hat: ["..........", "..........", "......BBBB", "....BBWBBB", "...BBBBBWB", "...BBBBBBB"],
      body: ["......AASS", ".....AKAWW", "....AAKWWW", "....S.AWWW", ".....AAWWW", ".....AAWQW", ".....AAWWW", ".......OOK"],
      colors: { A: "#8a6a52", B: "#d9623b", W: "#efe3c4", Q: "#e0a058", O: "#6b3f1d" },
    },
  },
};

// 표정: [x, y, 너비, 높이, 색]. 눈은 가운데에서 두 칸씩 떨어져 있습니다.
type Box = [number, number, number, number, string];
const FACES: Record<Fate | "idle", Box[]> = {
  idle: [[7, 8, 1, 3, BLACK], [11, 8, 1, 3, BLACK]],
  survived: [
    [7, 8, 1, 1, BLACK], [6, 9, 1, 1, BLACK], [8, 9, 1, 1, BLACK],
    [11, 8, 1, 1, BLACK], [10, 9, 1, 1, BLACK], [12, 9, 1, 1, BLACK],
    [8, 10, 3, 1, "#f5401d"],
  ],
  died: [[6, 9, 2, 1, BLACK], [11, 9, 2, 1, BLACK]],
};

const createGrid = (width: number, height: number): Grid =>
  Array.from({ length: height }, () => Array<string | undefined>(width).fill(undefined));

function paintBoxes(grid: Grid, boxes: Box[]) {
  for (const [left, top, width, height, color] of boxes) {
    for (let y = top; y < top + height; y++) grid[y].fill(color, left, left + width);
  }
}

function paintMirrored(grid: Grid, rows: string[], top: number, colors: Palette) {
  rows.forEach((row, y) =>
    [...row].forEach((cell, x) => {
      if (cell === ".") return;
      grid[top + y][x] = colors[cell];
      grid[top + y][SPRITE_WIDTH - 1 - x] = colors[cell];
    }),
  );
}

function paintPassenger({ sex, ageGroup, pclass }: Passenger, fate: Fate | null) {
  const { hat, body, colors } = OUTFITS[sex][pclass];
  const bodyRows = ageGroup === "child" ? CHILD_BODY_ROWS.map((row) => body[row]) : body;
  const palette = { R: "#f5401d", ...colors, K: BLACK, S: "#ffe0bd", H: HAIR[ageGroup] };
  const grid = createGrid(SPRITE_WIDTH, BODY_TOP + bodyRows.length + 1);

  paintMirrored(grid, bodyRows, BODY_TOP, palette);
  paintMirrored(grid, HEADS[sex][ageGroup], HEAD_TOP, palette);
  paintMirrored(grid, hat, 1, palette);
  if (sex === "female" && pclass === "1") {
    // 모자 깃털
    paintBoxes(grid, [[13, 1, 2, 1, "#f58bb0"], [12, 2, 3, 1, "#f58bb0"], [12, 3, 2, 1, "#f58bb0"]]);
  }
  paintBoxes(grid, FACES[fate ?? "idle"]);

  return grid.map((row, y) =>
    row.map(
      (color, x) =>
        color ?? (row[x - 1] || row[x + 1] || grid[y - 1]?.[x] || grid[y + 1]?.[x] ? BLACK : undefined),
    ),
  );
}

const SCENES: Record<Fate | "idle", { back: Box[]; front: Box[] }> = {
  // 낮의 갑판
  idle: {
    back: [
      [0, 0, 41, 15, "#bfe3fa"],
      [3, 4, 7, 1, WHITE], [4, 3, 4, 1, WHITE], [31, 7, 7, 1, WHITE], [33, 6, 4, 1, WHITE],
      [0, 15, 41, 8, "#4a9fd8"],
      [0, 16, 41, 1, WHITE], [0, 19, 41, 1, WHITE],
      [3, 16, 1, 7, WHITE], [9, 16, 1, 7, WHITE], [31, 16, 1, 7, WHITE], [37, 16, 1, 7, WHITE],
      [0, 23, 41, 8, "#d19a5b"], [0, 23, 41, 1, "#a8703c"], [0, 27, 41, 1, "#a8703c"],
    ],
    front: [],
  },
  // 해 뜨는 바다의 구명보트
  survived: {
    back: [
      [0, 0, 41, 18, "#ffd99a"],
      [33, 11, 4, 1, "#f5401d"], [32, 12, 6, 1, "#f5401d"], [31, 13, 8, 5, "#f5401d"],
      [0, 18, 41, 13, "#4a9fd8"],
    ],
    front: [
      [5, 20, 31, 3, BLACK], [6, 21, 29, 1, "#d19a5b"],
      [6, 23, 29, 2, BLACK], [7, 23, 27, 1, WHITE], [7, 22, 27, 1, WHITE],
      [7, 24, 27, 2, BLACK], [8, 24, 25, 1, WHITE],
      [9, 25, 23, 2, BLACK], [10, 25, 21, 1, WHITE],
      [2, 27, 6, 1, WHITE], [14, 28, 10, 1, WHITE], [33, 27, 5, 1, WHITE],
    ],
  },
  // 밤바다 위로 떠오르는 영혼
  died: {
    back: [
      [0, 0, 41, 25, "#34508c"],
      [4, 4, 1, 1, WHITE], [8, 11, 1, 1, WHITE], [3, 17, 1, 1, WHITE],
      [33, 3, 1, 1, WHITE], [37, 9, 1, 1, WHITE], [31, 13, 1, 1, WHITE],
      [35, 18, 2, 1, WHITE], [34, 19, 4, 1, WHITE], [34, 20, 5, 2, "#bfe3fa"], [33, 22, 7, 3, "#bfe3fa"],
      [0, 25, 41, 6, "#1d3266"],
      [4, 27, 5, 1, "#34508c"], [17, 28, 7, 1, "#34508c"], [32, 27, 5, 1, "#34508c"],
    ],
    front: [],
  },
};

// 사망 장면의 유령 색: 원래 색을 옅은 하늘색과 섞는다.
function toGhost(color: string) {
  if (color === BLACK) return color;
  const ghost = [226, 238, 255];
  return `rgb(${ghost.map((value, index) => {
    const original = parseInt(color.slice(1 + index * 2, 3 + index * 2), 16);
    return Math.round(original * 0.3 + value * 0.7);
  })})`;
}

function paintScene(passenger: Passenger, fate: Fate | null) {
  const scene = createGrid(SCENE_WIDTH, SCENE_HEIGHT);
  const { back, front } = SCENES[fate ?? "idle"];
  const sprite = paintPassenger(passenger, fate);
  const isChild = passenger.ageGroup === "child";
  const left = (SCENE_WIDTH - SPRITE_WIDTH) / 2;
  const top = fate === "survived" ? (isChild ? 5 : 4) : (fate === "died" ? 26 : 29) - sprite.length;

  paintBoxes(scene, back);
  sprite.forEach((row, y) =>
    row.forEach((color, x) => {
      if (color) scene[top + y][left + x] = fate === "died" ? toGhost(color) : color;
    }),
  );
  if (fate === "died") {
    // 천사 고리
    paintBoxes(scene, [[17, top - 3, 7, 1, "#ffd83d"], [16, top - 2, 1, 1, "#ffd83d"], [24, top - 2, 1, 1, "#ffd83d"], [17, top - 1, 7, 1, "#ffd83d"]]);
  }
  paintBoxes(scene, front);
  return scene;
}

export function PassengerAvatar({ fate, ...passenger }: Passenger & { fate: Fate | null }) {
  const { sex, ageGroup, pclass } = passenger;
  return (
    <svg
      key={fate ?? "idle"}
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${pclass}등석 ${AGE_GROUP_LABEL[ageGroup]} ${sex === "female" ? "여성" : "남성"} 승객 아바타${fate ? `, ${FATE_LABEL[fate]}` : ""}`}
      className="block w-full rounded-lg motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
    >
      {paintScene(passenger, fate).flatMap((row, y) =>
        row.map((color, x) => <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} />),
      )}
    </svg>
  );
}
