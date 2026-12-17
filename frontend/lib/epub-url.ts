// 이펍제작은 따로 배포하는 서비스(epub/)입니다. 배포에서는 NEXT_PUBLIC_EPUB_URL에 그 도메인을 넣습니다.
export const EPUB_URL =
  process.env.NEXT_PUBLIC_EPUB_URL ||
  (process.env.NODE_ENV === "development" ? "http://127.0.0.1:5174" : "");
