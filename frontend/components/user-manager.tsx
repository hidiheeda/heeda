"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  api,
  type UserItem,
  type UserListResponse,
  type UserStatusRequest,
  type UserStatusResponse,
} from "@/lib/api";

const STATUS_LABEL: Record<UserItem["status"], string> = {
  pending: "승인 대기",
  approved: "승인됨",
  rejected: "거절됨",
};

function toMessage(error: unknown) {
  return error instanceof Error ? error.message : "백엔드에 연결할 수 없습니다.";
}

// 관리자가 가입 신청을 승인하거나 거절하는 목록입니다.
export function UserManager() {
  const [users, setUsers] = useState<UserItem[] | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadUsers = useCallback(
    () =>
      api<UserListResponse>("/users")
        .then((data) => setUsers(data.users))
        .catch((error: unknown) => setErrorMessage(toMessage(error))),
    [],
  );

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function changeStatus(userId: string, status: UserStatusRequest["status"]) {
    setSavingId(userId);
    setErrorMessage(null);
    try {
      await api<UserStatusResponse>(`/users/${userId}/status`, {
        status,
      } satisfies UserStatusRequest);
      await loadUsers();
    } catch (error) {
      setErrorMessage(toMessage(error));
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="mt-5 text-sm">
      {errorMessage && (
        <p role="alert" className="mb-3 text-destructive">
          {errorMessage}
        </p>
      )}
      {users === null && !errorMessage && (
        <p className="text-muted-foreground">회원을 불러오는 중입니다.</p>
      )}
      {users?.length === 0 && <p className="text-muted-foreground">아직 가입 신청이 없습니다.</p>}
      {users && users.length > 0 && (
        <ul className="divide-y divide-border border-t border-b border-border">
          {users.map((user) => (
            <li key={user.user_id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div className="min-w-0">
                <p className="font-medium">
                  {user.name}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    {STATUS_LABEL[user.status]}
                  </span>
                </p>
                <p className="text-muted-foreground wrap-anywhere">
                  {user.email} · {new Date(user.created_at).toLocaleDateString("ko-KR")}
                </p>
              </div>
              <div className="flex gap-2">
                {user.status !== "approved" && (
                  <Button
                    size="sm"
                    disabled={savingId !== null}
                    aria-label={`${user.email} 승인`}
                    onClick={() => changeStatus(user.user_id, "approved")}
                  >
                    승인
                  </Button>
                )}
                {user.status !== "rejected" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={savingId !== null}
                    aria-label={`${user.email} ${user.status === "approved" ? "승인 취소" : "거절"}`}
                    onClick={() => changeStatus(user.user_id, "rejected")}
                  >
                    {user.status === "approved" ? "승인 취소" : "거절"}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
