import { EpubStudio } from "@/components/epub-studio";

// EPUB을 만들고 고치는 첫 화면입니다. 편집기는 상단 바와 안내 문구를 뺀 화면 높이를 채웁니다.
export default function HomePage() {
  return (
    <main aria-label="EPUB 제작 페이지" className="px-4 pb-4 sm:px-6">
      <div className="pb-2 text-xs leading-4 text-muted-foreground">
        <p>정보 보호를 위해 로그인하지 않고 쓰는 것을 권합니다. 작업 도중 저장이 필요하면 가입한 뒤 로그인해 저장 기능을 이용하세요.</p>
        <p>관리자는 문제가 생긴 경우를 제외하고 데이터에 접근하지 않는 것이 사이트 정책입니다.</p>
      </div>
      <EpubStudio height="calc(100dvh - 112px)" />
    </main>
  );
}
