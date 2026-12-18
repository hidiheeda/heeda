"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { api, type InquiryListResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

// 한 번에 보여 줄 페이지 번호 개수(블록)입니다. 한 페이지의 문의 개수(20개)는 백엔드가 정합니다.
const PAGE_BLOCK = 10;

// 메일 봉투로 받은 문의를 한 페이지씩 불러옵니다. 관리자 사무소와 메일 관리 페이지에서 함께 씁니다.
export function useInquiries(page = 1) {
  const [data, setData] = useState<InquiryListResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api<InquiryListResponse>(`/inquiries?page=${page}`)
      .then((response) => {
        if (alive) {
          setData(response);
          setError("");
        }
      })
      .catch((caught: unknown) => {
        if (alive) setError(caught instanceof Error ? caught.message : "문의 목록을 불러오지 못했습니다.");
      });
    return () => {
      alive = false;
    };
  }, [page]);

  return { data, error };
}

// 문의 목록입니다. 제목을 누르면 아코디언처럼 그 문의만 펼쳐지고, 다른 문의는 접힙니다.
export function InquiryList({ data, error }: { data: InquiryListResponse | null; error: string }) {
  const [openId, setOpenId] = useState<number | null>(null);

  if (error) {
    return (
      <p role="alert" className="mt-4 text-sm text-destructive">
        {error}
      </p>
    );
  }
  if (!data) return <p className="mt-4 text-sm text-muted-foreground">불러오는 중입니다.</p>;
  if (data.inquiries.length === 0) return <p className="mt-4 text-sm text-muted-foreground">아직 받은 문의가 없습니다.</p>;

  return (
    <ul className="mt-4 flex flex-col divide-y divide-border border-t border-b border-border">
      {data.inquiries.map((inquiry) => {
        const open = openId === inquiry.id;
        const panelId = `inquiry-panel-${inquiry.id}`;
        return (
          <li key={inquiry.id} className="text-sm">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId(open ? null : inquiry.id)}
              className="flex w-full cursor-pointer items-center gap-3 py-3 text-left hover:bg-muted/50"
            >
              <span className="min-w-0 flex-1 truncate font-medium">{inquiry.subject}</span>
              <span className="hidden max-w-48 truncate text-xs text-muted-foreground sm:inline">{inquiry.email}</span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {new Date(inquiry.created_at).toLocaleDateString("ko-KR")}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")}
              />
            </button>
            {open && (
              <div id={panelId} className="mb-3 rounded-xl bg-muted/50 p-3">
                <p className="text-xs text-muted-foreground">
                  보낸 사람{" "}
                  <a href={`mailto:${inquiry.email}`} className="underline underline-offset-2">
                    {inquiry.email}
                  </a>{" "}
                  · {new Date(inquiry.created_at).toLocaleString("ko-KR")}
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words">{inquiry.message}</p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// 페이지 번호를 10개씩 묶어 보여 줍니다. 예: 1~10, 다음 블록 11~20.
export function Pagination({
  page,
  total,
  pageSize,
  onChange,
}: {
  page: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
}) {
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  const blockStart = Math.floor((page - 1) / PAGE_BLOCK) * PAGE_BLOCK + 1;
  const blockEnd = Math.min(blockStart + PAGE_BLOCK - 1, lastPage);
  const pages = Array.from({ length: blockEnd - blockStart + 1 }, (_, index) => blockStart + index);
  const arrow =
    "flex size-8 cursor-pointer items-center justify-center rounded-md hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="문의 목록 페이지" className="mt-4 flex items-center justify-center gap-1 text-sm">
      <button type="button" aria-label="이전 블록" disabled={blockStart === 1} onClick={() => onChange(blockStart - 1)} className={arrow}>
        <ChevronsLeft className="size-4" aria-hidden="true" />
      </button>
      <button type="button" aria-label="이전 페이지" disabled={page === 1} onClick={() => onChange(page - 1)} className={arrow}>
        <ChevronLeft className="size-4" aria-hidden="true" />
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          aria-current={number === page ? "page" : undefined}
          onClick={() => onChange(number)}
          className={cn(
            "min-w-8 cursor-pointer rounded-md px-2 py-1 tabular-nums hover:bg-muted",
            number === page && "bg-foreground font-semibold text-background hover:bg-foreground",
          )}
        >
          {number}
        </button>
      ))}
      <button type="button" aria-label="다음 페이지" disabled={page === lastPage} onClick={() => onChange(page + 1)} className={arrow}>
        <ChevronRight className="size-4" aria-hidden="true" />
      </button>
      <button type="button" aria-label="다음 블록" disabled={blockEnd === lastPage} onClick={() => onChange(blockEnd + 1)} className={arrow}>
        <ChevronsRight className="size-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
