// 이펍제작은 따로 배포하는 서비스(epub/)입니다. 배포에서는 NEXT_PUBLIC_EPUB_URL에 그 도메인을 넣습니다.
// 로컬 개발에서는 이펍 서버를 따로 켜지 않아도 되도록 배포된 이펍 사이트로 연결합니다.
export const EPUB_URL =
  process.env.NEXT_PUBLIC_EPUB_URL ||
  (process.env.NODE_ENV === "development" ? "https://heeda-epub.vercel.app" : "");
