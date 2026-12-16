"use client";

import { useState, type DragEvent } from "react";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api, type FeaturePreviewResponse, type FeatureUploadResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

// 백엔드(feature_service.py)의 MAX_FILE_BYTES와 같은 값입니다.
const MAX_FILE_BYTES = 10 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

// CSV나 엑셀 파일을 고르면 백엔드(/api/feature/preview)가 저장하지 않고 앞부분만 보여 줍니다.
// 내용을 확인하고 업로드 버튼을 눌러야 백엔드(/api/feature/upload)에 저장됩니다.
// 엑셀이면 백엔드가 첫 번째 시트를 CSV로도 만들어 함께 저장합니다.
export function FileUpload() {
  const [selected, setSelected] = useState<{ file: File; preview: FeaturePreviewResponse } | null>(null);
  const [uploaded, setUploaded] = useState<FeatureUploadResponse | null>(null);
  const [previewing, setPreviewing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const busy = previewing || uploading;

  async function selectFile(files: FileList | null) {
    if (busy || !files || files.length === 0) return;
    setSelected(null);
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
    setPreviewing(true);
    try {
      const query = new URLSearchParams({ file_name: file.name });
      const preview = await api<FeaturePreviewResponse>(`/feature/preview?${query}`, file);
      setSelected({ file, preview });
    } catch (previewError) {
      setError(previewError instanceof Error ? previewError.message : "파일을 읽지 못했습니다.");
    } finally {
      setPreviewing(false);
    }
  }

  // 실패하면 다시 누를 수 있도록 고른 파일과 미리보기를 남겨 둡니다.
  async function uploadFile(file: File) {
    setError(null);
    setUploading(true);
    try {
      const query = new URLSearchParams({ file_name: file.name });
      setUploaded(await api<FeatureUploadResponse>(`/feature/upload?${query}`, file));
      setSelected(null);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "업로드에 실패했습니다.");
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    void selectFile(event.dataTransfer.files);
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
        <span className="font-medium break-keep">{previewing ? "파일을 읽는 중입니다..." : "파일을 끌어다 놓거나 눌러서 선택하세요"}</span>
        <span className="text-sm text-muted-foreground">CSV 또는 엑셀(.xlsx, .xls) 파일 1개 · 최대 10MB</span>
        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          aria-label="CSV 또는 엑셀 파일 선택"
          disabled={busy}
          onChange={(event) => {
            void selectFile(event.target.files);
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

      {selected && (
        <>
          <div className="flex items-center gap-3 rounded-xl border border-border p-3">
            <FileSpreadsheet className="size-6 shrink-0 stroke-[1.5] text-foreground/80" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{selected.file.name}</p>
              <p className="text-xs text-muted-foreground">{formatSize(selected.file.size)}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="파일 선택 취소"
              title="파일 선택 취소"
              disabled={uploading}
              onClick={() => {
                setSelected(null);
                setError(null);
              }}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <Button
            size="lg"
            className="self-end"
            disabled={uploading}
            onClick={() => void uploadFile(selected.file)}
          >
            {uploading ? "업로드 중..." : "업로드"}
          </Button>
          <section aria-labelledby="preview-title" className="min-w-0 rounded-xl border border-border p-4">
            <h2 id="preview-title" className="font-semibold">
              파일 미리보기
            </h2>
            <p className="mt-2 text-sm break-all">
              <span className="font-medium">{selected.file.name}</span>
              <span className="text-muted-foreground">
                {" "}
                · {selected.preview.row_count}행 · {selected.preview.column_count}열
              </span>
            </p>
            <div className="mt-3 overflow-hidden rounded-xl border border-border [&>[data-slot=table-container]]:max-h-[28rem]">
              <Table>
                <TableHeader className="sticky top-0 bg-muted">
                  <TableRow>
                    {selected.preview.columns.map((column, columnIndex) => (
                      <TableHead key={columnIndex} className="px-3">
                        {column}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selected.preview.preview_rows.map((row, rowIndex) => (
                    <TableRow key={rowIndex}>
                      {row.map((value, columnIndex) => (
                        <TableCell key={columnIndex} className="px-3">
                          {value}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              아직 저장하지 않았습니다. 앞 20행, 100열까지만 보여줍니다. 엑셀은 첫 번째 시트를 읽습니다.
            </p>
          </section>
        </>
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
