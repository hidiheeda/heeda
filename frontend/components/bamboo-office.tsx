"use client";

import { useId, type KeyboardEvent, type ReactNode } from "react";
import heedaImage from "@/assets/heeda/heeda.webp";
import heediImage from "@/assets/mascot-front.svg";
import heediDarkImage from "@/assets/mascot-front-dark.svg";

// 관리자 화면의 '희다의 대나무숲 사무소' 그림입니다. 방을 누르면 그 방의 업무를 아래 정보판에 보여 줍니다.
// 지금은 토대 단계라 캐릭터가 모자라서, 희디·희다 그림과 그 다크 버전을 더미로 앉혀 둡니다.
// 희디 우체통의 희디는 '메일관리자'이고, 누르면 메일 관리 페이지로 갑니다.

export type RoomId = "reception" | "study" | "mailbox" | "seoul" | "saju" | "epub";

// 나중에 AI 에이전트가 앉을 연구실 자리입니다. 지금은 비어 있습니다.
export const AGENT_SEATS: { id: Extract<RoomId, "seoul" | "saju" | "epub">; label: string; role: string }[] = [
  { id: "seoul", label: "데이터 연구실", role: "서울 CCTV·범죄 같은 공공데이터를 분석합니다." },
  { id: "saju", label: "사주 정자", role: "사주·운세 페르소나를 맡습니다." },
  { id: "epub", label: "원고 공방", role: "원고를 다듬고 이펍으로 묶습니다." },
];

export const ROOM_LABELS: Record<RoomId, string> = {
  reception: "접수처",
  study: "희다 집무실",
  mailbox: "희디 우체통",
  seoul: "데이터 연구실",
  saju: "사주 정자",
  epub: "원고 공방",
};

type Badges = Partial<Record<RoomId, string>>;

const INK = "fill-[#3b3a36] dark:fill-[#d8d4c8]";
const PAPER = "fill-[#fbf8f0] dark:fill-[#262622]";

export function BambooOffice({
  selected,
  badges,
  onSelect,
  onOpenMail,
}: {
  selected: RoomId;
  badges: Badges;
  onSelect: (room: RoomId) => void;
  onOpenMail: () => void;
}) {
  return (
    <svg
      viewBox="0 0 960 540"
      role="group"
      aria-label="희다의 대나무숲 사무소. 방을 고르면 아래에 업무가 나옵니다."
      className="block h-auto w-full rounded-2xl border border-border bg-[#f1eee3] dark:bg-[#171815]"
    >
      {/* 뒤쪽 대숲 */}
      {Array.from({ length: 17 }, (_, index) => (
        <Bamboo key={index} x={20 + index * 57 + (index % 3) * 9} height={330 + (index % 4) * 40} faint />
      ))}
      <path
        d="M0 500 Q240 470 480 492 T960 488 L960 540 L0 540 Z"
        className="fill-[#dfe3cf] dark:fill-[#20251d]"
      />

      <Room id="reception" x={40} y={110} width={240} height={170} selected={selected} badge={badges.reception} onSelect={onSelect}>
        <Character kind="heedi-dark" x={160} y={182} size={80} />
        <Desk x={70} y={240} />
      </Room>

      <Room id="study" x={360} y={60} width={240} height={220} selected={selected} badge={badges.study} onSelect={onSelect}>
        <Character kind="heeda" x={430} y={120} size={110} />
        <Desk x={390} y={245} />
      </Room>

      <Room id="mailbox" x={680} y={110} width={240} height={170} selected={selected} badge={badges.mailbox} onSelect={onSelect}>
        <Mailbox x={720} y={200} />
      </Room>
      <MailKeeper x={790} y={160} onOpen={onOpenMail} />

      {AGENT_SEATS.map(({ id }, index) => (
        <Room key={id} id={id} x={110 + index * 270} y={330} width={200} height={140} selected={selected} badge={badges[id]} onSelect={onSelect}>
          <Character kind={index === 1 ? "heeda-dark" : "heedi-dark"} x={180 + index * 270} y={398} size={60} dummy />
        </Room>
      ))}

      {/* 앞쪽 대나무 몇 그루 */}
      <Bamboo x={8} height={520} />
      <Bamboo x={940} height={500} />
      <Bamboo x={330} height={170} />
      <Bamboo x={630} height={150} />
    </svg>
  );
}

function Room({
  id,
  x,
  y,
  width,
  height,
  selected,
  badge,
  onSelect,
  children,
}: {
  id: RoomId;
  x: number;
  y: number;
  width: number;
  height: number;
  selected: RoomId;
  badge?: string;
  onSelect: (room: RoomId) => void;
  children: ReactNode;
}) {
  const active = selected === id;
  const label = ROOM_LABELS[id];

  function handleKey(event: KeyboardEvent<SVGGElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(id);
    }
  }

  return (
    <g
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={badge ? `${label}, ${badge}` : label}
      onClick={() => onSelect(id)}
      onKeyDown={handleKey}
      className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#4f7a5a]"
    >
      {/* 지붕: 처마가 살짝 들린 정자 모양 */}
      <path
        d={`M${x - 14} ${y + 26} Q${x + width / 2} ${y - 18} ${x + width + 14} ${y + 26} L${x + width - 8} ${y + 34} L${x + 8} ${y + 34} Z`}
        className={INK}
      />
      <rect
        x={x}
        y={y + 34}
        width={width}
        height={height - 34}
        rx={6}
        strokeWidth={active ? 4 : 2}
        className={`${PAPER} ${active ? "stroke-[#4f7a5a]" : "stroke-[#3b3a36]/40 dark:stroke-[#d8d4c8]/40"}`}
      />
      <text
        x={x + width / 2}
        y={y + 58}
        textAnchor="middle"
        fontSize={17}
        fontWeight={active ? 700 : 500}
        className={INK}
      >
        {label}
      </text>
      {children}
      {badge && (
        <g pointerEvents="none">
          <rect
            x={x + width / 2 - (badge.length * 8 + 16) / 2}
            y={y - 30}
            width={badge.length * 8 + 16}
            height={24}
            rx={12}
            className="fill-[#4f7a5a]"
          />
          <text x={x + width / 2} y={y - 13} textAnchor="middle" fontSize={13} fontWeight={600} fill="#ffffff">
            {badge}
          </text>
        </g>
      )}
    </g>
  );
}

// 대나무 한 그루: 줄기, 마디, 잎 몇 장입니다.
function Bamboo({ x, height, faint = false }: { x: number; height: number; faint?: boolean }) {
  const top = 540 - height;
  const nodes = Math.floor(height / 70);
  return (
    <g pointerEvents="none" opacity={faint ? 0.28 : 0.9} className="fill-[#5f7f5f] dark:fill-[#6f8f6a]">
      <rect x={x} y={top} width={9} height={height} rx={4} />
      {Array.from({ length: nodes }, (_, index) => (
        <rect key={index} x={x - 1} y={top + 50 + index * 70} width={11} height={3} rx={1.5} className="fill-[#3f5a40]" />
      ))}
      <ellipse cx={x + 22} cy={top + 30} rx={20} ry={5} transform={`rotate(-25 ${x + 22} ${top + 30})`} />
      <ellipse cx={x - 14} cy={top + 70} rx={18} ry={4.5} transform={`rotate(30 ${x - 14} ${top + 70})`} />
    </g>
  );
}

type CharacterKind = "heedi" | "heedi-dark" | "heeda" | "heeda-dark";

// 캐릭터 그림 한 장입니다. 희다 그림은 사각형이라 동그란 액자로 자르고, 희다 다크 버전은 색을 뒤집어 씁니다.
// 다크 버전은 밝은 배경에서 안 보이므로 어두운 동그란 판 위에 그립니다.
function Character({
  kind,
  x,
  y,
  size,
  dummy = false,
}: {
  kind: CharacterKind;
  x: number;
  y: number;
  size: number;
  dummy?: boolean;
}) {
  const clipId = useId();
  const isHeeda = kind.startsWith("heeda");
  const dark = kind.endsWith("dark");
  const href = isHeeda ? heedaImage.src : dark ? heediDarkImage.src : heediImage.src;

  return (
    <g pointerEvents="none" opacity={dummy ? 0.9 : 1}>
      {isHeeda && (
        <clipPath id={clipId}>
          <circle cx={x + size / 2} cy={y + size / 2} r={size / 2} />
        </clipPath>
      )}
      <circle
        cx={x + size / 2}
        cy={y + size / 2}
        r={size / 2 + 2}
        className={dark ? "fill-[#2a2a27]" : isHeeda ? "fill-[#3b3a36]/20" : "fill-transparent"}
      />
      <image
        href={href}
        x={x}
        y={y}
        width={size}
        height={size}
        clipPath={isHeeda ? `url(#${clipId})` : undefined}
        style={isHeeda && dark ? { filter: "invert(0.9)" } : undefined}
      />
    </g>
  );
}

// 메일관리자 희디입니다. 방과 따로 누를 수 있도록 방 그룹 밖에 둡니다.
function MailKeeper({ x, y, onOpen }: { x: number; y: number; onOpen: () => void }) {
  function handleKey(event: KeyboardEvent<SVGGElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen();
    }
  }

  return (
    <g
      role="link"
      tabIndex={0}
      aria-label="메일관리자 희디. 누르면 메일 관리 페이지로 갑니다."
      onClick={onOpen}
      onKeyDown={handleKey}
      className="group cursor-pointer outline-none"
    >
      <title>메일관리자 희디 · 메일 관리로 가기</title>
      <circle
        cx={x + 50}
        cy={y + 50}
        r={52}
        strokeWidth={3}
        className="fill-transparent stroke-transparent group-hover:stroke-[#4f7a5a] group-focus-visible:stroke-[#4f7a5a]"
      />
      <image href={heediImage.src} x={x} y={y} width={100} height={100} className="dark:hidden" />
      <image href={heediDarkImage.src} x={x} y={y} width={100} height={100} className="hidden dark:inline" />
      <rect x={x + 8} y={y + 100} width={84} height={20} rx={10} className="fill-[#a6493b]" />
      <text x={x + 50} y={y + 114} textAnchor="middle" fontSize={12} fontWeight={600} fill="#ffffff">
        메일관리자
      </text>
    </g>
  );
}

function Desk({ x, y }: { x: number; y: number }) {
  return (
    <g pointerEvents="none" className={INK} opacity={0.55}>
      <rect x={x} y={y - 24} width={64} height={6} rx={2} />
      <rect x={x + 6} y={y - 18} width={4} height={22} />
      <rect x={x + 54} y={y - 18} width={4} height={22} />
    </g>
  );
}

function Mailbox({ x, y }: { x: number; y: number }) {
  return (
    <g pointerEvents="none">
      <rect x={x} y={y} width={46} height={40} rx={8} className="fill-[#a6493b] dark:fill-[#c0604f]" />
      <rect x={x + 9} y={y + 12} width={28} height={5} rx={2} className="fill-[#3b3a36]" />
      <rect x={x + 20} y={y + 40} width={6} height={36} className={INK} />
    </g>
  );
}
