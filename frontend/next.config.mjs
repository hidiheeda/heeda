/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel 배포에서 이미지 최적화 경로(/_next/image)가 404라서 원본 파일을 바로 불러옵니다.
  images: { unoptimized: true },
  // 로컬 개발에서 /api 요청을 FastAPI 백엔드로 넘깁니다. (배포에서는 vercel.json이 처리)
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return [{ source: "/api/:path*", destination: "http://127.0.0.1:8080/api/:path*" }];
  },
};

export default nextConfig;
