/** @type {import('next').NextConfig} */
const nextConfig = {
  // 로컬 개발에서 /api 요청을 이펍 백엔드로 넘깁니다. (배포에서는 epub/vercel.json이 처리)
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return [{ source: "/api/:path*", destination: "http://127.0.0.1:8081/api/:path*" }];
  },
};

export default nextConfig;
