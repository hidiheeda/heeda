// epub-studio-service 와 주고받는 함수. 편집기 엔진(studio.ts)은 이 모양만 알면 된다.

export interface DraftState {
  html: string;
  css: string;
  title: string;
  author: string;
  toc: unknown;
  meta: Record<string, string>;
}

export interface BookFileEntry {
  path: string;
  fid: string;
  kind: "text" | "bin";
  size?: number;
}

export interface BookManifest {
  name: string;
  opf_path: string;
  sel: string;
  files: BookFileEntry[];
  updated_at?: number;
}

export interface StudioApi {
  loadDraft(): Promise<(DraftState & { updated_at: number }) | null>;
  saveDraft(state: DraftState): Promise<{ updated_at: number }>;
  loadCover(): Promise<Blob | null>;
  saveCover(image: Blob): Promise<{ updated_at: number }>;
  deleteCover(): Promise<void>;
  loadBook(): Promise<BookManifest | null>;
  saveBook(manifest: BookManifest): Promise<{ updated_at: number }>;
  loadBookFile(fid: string): Promise<ArrayBuffer>;
  saveBookFile(fid: string, path: string, kind: "text" | "bin", data: Uint8Array): Promise<{ updated_at: number }>;
  deleteBook(): Promise<void>;
}

export class StudioApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/**
 * @param base  게이트웨이 경로. 기본 /api/epub-studio
 * @param init  모든 요청에 더할 설정. 예: { credentials: "include", headers: { Authorization: "Bearer …" } }
 */
export function createStudioApi(base = "/api/epub-studio", init: RequestInit = {}): StudioApi {
  const root = base.replace(/\/$/, "");

  async function call(path: string, opt: RequestInit = {}, okIfMissing = false): Promise<Response | null> {
    const headers = new Headers(init.headers);
    new Headers(opt.headers).forEach((v, k) => headers.set(k, v));
    const res = await fetch(root + path, { credentials: "same-origin", ...init, ...opt, headers });
    if (okIfMissing && res.status === 404) return null;
    if (!res.ok) {
      let msg = `요청 실패 (${res.status})`;
      try {
        const body = await res.json();
        if (typeof body.detail === "string") msg = body.detail;
        else if (body.detail?.message) msg = body.detail.message;
      } catch {
        /* JSON 이 아닌 오류 */
      }
      throw new StudioApiError(res.status, msg);
    }
    return res;
  }
  const json = (body: unknown): RequestInit => ({
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  return {
    async loadDraft() {
      const r = await call("/draft", {}, true);
      if (!r) return null;
      const { data, updated_at } = await r.json();
      return { ...data, updated_at };
    },
    async saveDraft(state) {
      return (await call("/draft", json({ data: state })))!.json();
    },
    async loadCover() {
      const r = await call("/draft/cover", {}, true);
      return r ? r.blob() : null;
    },
    async saveCover(image) {
      return (await call("/draft/cover", { method: "PUT", headers: { "Content-Type": image.type }, body: image }))!.json();
    },
    async deleteCover() {
      await call("/draft/cover", { method: "DELETE" });
    },
    async loadBook() {
      const r = await call("/book", {}, true);
      return r ? r.json() : null;
    },
    async saveBook(manifest) {
      return (await call("/book", json(manifest)))!.json();
    },
    async loadBookFile(fid) {
      return (await call(`/book/files/${encodeURIComponent(fid)}`))!.arrayBuffer();
    },
    async saveBookFile(fid, path, kind, data) {
      const q = new URLSearchParams({ path, kind });
      return (await call(`/book/files/${encodeURIComponent(fid)}?${q}`, {
        method: "PUT",
        headers: { "Content-Type": "application/octet-stream" },
        body: new Blob([data as BlobPart]),
      }))!.json();
    },
    async deleteBook() {
      await call("/book", { method: "DELETE" });
    },
  };
}
