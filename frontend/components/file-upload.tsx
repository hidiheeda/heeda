"use client";

import { useState, type DragEvent } from "react";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, type FeatureUploadResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

// 백엔드(feature_service.py)의 MAX_FILE_BYTES와 같은 값입니다.
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// CSV나 엑셀 파일을 끌어다 놓거나 고르면 바로 백엔드(/api/feature/upload)로 보내 저장합니다.
// 엑셀이면 백엔드가 첫 번째 시트를 CSV로도 만들어 함께 저장합니다.
export function FileUpload() {
  const [uploaded, setUploaded] = useState<FeatureUploadResponse | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function uploadFile(files: FileList | null) {
    if (uploading || !files || files.length === 0) return;
    setUploaded(null);
    if (files.length > 1) {
      setError("파일은 한 개만 올릴 수 있습니다.");
      return;
    }
    const file = files[0];
    if (!/\.(csv|xlsx|xls)$/i.test(file.name)) {
      setError("CSV와 엑셀 파일만 올릴 수 있습니다.");
      return;
    }
    if (file.size === 0) {
      setError("빈 파일입니다. 다른 파일을 골라 주세요.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("파일은 10MB까지 올릴 수 있습니다.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const query = new URLSearchParams({ file_name: file.name });
      setUploaded(await api<FeatureUploadResponse>(`/feature/upload?${query}`, file));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "업로드에 실패했습니다.");
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    void uploadFile(event.dataTransfer.files);
  }

  return (
    <div className="flex flex-col gap-4">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex min-h-56 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input p-6 text-center transition-colors hover:bg-muted has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
          dragging && "border-primary bg-muted",
        )}
      >
        <Upload className="pointer-events-none size-8 stroke-[1.5] text-foreground/80" aria-hidden="true" />
        <span className="font-medium break-keep">{uploading ? "저장하는 중입니다..." : "파일을 끌어다 놓거나 눌러서 선택하세요"}</span>
        <span className="text-sm text-muted-foreground">CSV 또는 엑셀(.xlsx, .xls) 파일 1개 · 최대 10MB</span>
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          aria-label="CSV 또는 엑셀 파일 선택"
          disabled={uploading}
          onChange={(event) => {
            void uploadFile(event.target.files);
            // 같은 파일을 다시 골라도 선택되도록 비웁니다.
            event.target.value = "";
          }}
          className="sr-only"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      {uploaded && (
        <div role="status" className="flex items-center gap-3 rounded-xl border border-border p-3">
          <FileSpreadsheet className="size-6 shrink-0 stroke-[1.5] text-foreground/80" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{uploaded.file_name}</p>
            <p className="text-xs text-muted-foreground">저장했습니다 · {formatSize(uploaded.size)}</p>
            {uploaded.csv_file_name && (
              <p className="truncate text-xs text-muted-foreground">함께 만든 CSV: {uploaded.csv_file_name}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="알림 닫기"
            title="알림 닫기"
            onClick={() => setUploaded(null)}
          >
            <X aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
}
