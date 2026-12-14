"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { createStudioApi, type StudioApi } from "./api";
import { mountStudio } from "./studio";
import "./studio.css";

export interface EpubStudioProps {
  /** 직접 만든 API 를 넘길 때. null 이면 서버 없이 이 브라우저에만 저장한다. */
  api?: StudioApi | null;
  /** api 를 넘기지 않을 때 쓸 게이트웨이 경로 */
  apiBase?: string;
  /** 편집기 높이. 홈페이지 머리글 높이만큼 빼서 넘긴다. 예: "calc(100vh - 64px)" */
  height?: string;
}

/**
 * 간단 이펍 제작 편집기.
 * 화면과 동작은 studio.ts(엔진)가 맡고, 이 컴포넌트는 붙였다 떼는 일만 한다.
 */
export function EpubStudio({ api, apiBase = "/api/epub-studio", height = "100vh" }: EpubStudioProps) {
  const ref = useRef<HTMLDivElement>(null);
  const client = useMemo(() => (api === undefined ? createStudioApi(apiBase) : api), [api, apiBase]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return mountStudio(el, { api: client });
  }, [client]);

  return <div ref={ref} style={{ "--studio-height": height } as CSSProperties} />;
}
