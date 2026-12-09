import { redirect } from "next/navigation";

// 없는 주소로 들어오면 홈으로 보냅니다.
export default function NotFound() {
  redirect("/");
}
