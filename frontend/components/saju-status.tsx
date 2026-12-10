"use client";

import { useEffect, useState } from "react";
import { API_BASE_URL, type HealthResponse } from "@/lib/api";

// 사주 백엔드(/health)에 연결되는지 확인해 보여 줍니다.
export function SajuStatus() {
  const [status, setStatus] = useState<"checking" | "ok" | "failed">("checking");

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/saju/health`);
        if (!response.ok) throw new Error();
        const data: HealthResponse = await response.json();
        setStatus(data.status === "ok" ? "ok" : "failed");
      } catch {
        setStatus("failed");
      }
    }
    void checkHealth();
  }, []);

  if (status === "checking") {
    return <p className="text-sm text-foreground/80">사주 서버 연결 확인 중...</p>;
  }
  if (status === "failed") {
    return (
      <p role="alert" className="text-sm text-destructive">
        사주 서버에 연결하지 못했습니다.
      </p>
    );
  }
  return <p className="text-sm text-foreground/80">사주 서버에 연결되었습니다.</p>;
}
