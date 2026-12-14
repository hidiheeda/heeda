// 편집기 화면 틀입니다. studio.ts가 이 HTML을 화면에 그립니다.
export const TEMPLATE = `<div class="drop" id="drop" hidden aria-hidden="true"><strong>여기에 놓아 열기</strong><span>.epub → EPUB 편집으로 열기 · .txt·.md → 문단으로 넣기 · .html·.css → 칸 바꾸기 · 그림 → 표지</span></div>
<header class="top">
  <div class="brand">
    <h1>간단 이펍 제작</h1>
    <span class="sync" id="sync" data-state="">이 브라우저에 저장</span>
  </div>
  <nav class="modes" role="tablist" aria-label="작업 방식">
    <button role="tab" id="modeWrite" aria-selected="true" title="HTML·CSS 로 원고를 쓰고 EPUB 으로 묶어요">쓰기</button>
    <button role="tab" id="modeBook" aria-selected="false" title="EPUB 을 원래 구조 그대로 열어 파일별로 고쳐요">EPUB 편집</button>
  </nav>
  <div class="actions">
    <div class="dd-wrap">
      <button class="btn" id="openBtn" title="열기 (Ctrl+O) · EPUB·텍스트·HTML·CSS·그림">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v1H3z" fill="currentColor" opacity=".35"/><path d="M3 10h18l-2 8a2 2 0 0 1-2 1.6H5A2 2 0 0 1 3 18z" fill="currentColor"/></svg>열기</button>
      <button class="btn caret" id="openMore" aria-haspopup="menu" aria-expanded="false" aria-controls="ddOpen" aria-label="열기 메뉴 펼치기">▾</button>
      <div class="dd" id="ddOpen" role="menu" hidden>
        <button role="menuitem" id="bkOpen">EPUB 열기 · 파일별 편집 <small>원래 폴더·파일 구조 그대로 (Sigil 처럼)</small></button>
        <button role="menuitem" id="bkResume" hidden>이어서 편집 <small id="bkResumeName"></small></button>
        <button role="menuitem" id="epubOpen">EPUB 가져와 쓰기로 합치기 <small>본문을 HTML·CSS 칸 하나로 모아 고쳐요</small></button>
        <button role="menuitem" id="open">텍스트·HTML·CSS·그림 넣기 <small>쓰기 화면에 넣어요 · 그림은 표지로</small></button>
        <hr>
        <button role="menuitem" id="sample">예제 불러오기 <small>쓰기 화면을 예제로 바꿔요</small></button>
        <button role="menuitem" id="clear">새로 시작 <small>쓰기 화면을 비워요 · 되돌리기 가능</small></button>
        <button role="menuitem" id="bkForget" hidden>열어 둔 EPUB 계정에서 지우기 <small>내려받은 파일은 그대로</small></button>
      </div>
      <input type="file" id="file" multiple accept=".epub,application/epub+zip,.txt,.md,.html,.htm,.xhtml,.css,text/*,image/jpeg,image/png,image/webp,image/gif" hidden>
      <input type="file" id="bkFile" accept=".epub,application/epub+zip" hidden>
      <input type="file" id="epubFile" accept=".epub,application/epub+zip" hidden>
    </div>
    <div class="dd-wrap">
      <button class="btn main" id="saveBtn" title="EPUB 저장 (Ctrl+S)">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11m0 0-4-4m4 4 4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>EPUB 저장</button>
      <button class="btn main caret nm-only" id="saveMore" aria-haspopup="menu" aria-expanded="false" aria-controls="ddSave" aria-label="저장 메뉴 펼치기">▾</button>
      <div class="dd" id="ddSave" role="menu" hidden>
        <button role="menuitem" id="epub">EPUB 저장… <small>제목·저자·표지·회차 확인 후 저장</small></button>
        <button role="menuitem" id="save" hidden>HTML 파일로 저장 <small>미리보기와 같은 .html 한 파일</small></button>
        <button role="menuitem" id="copy">HTML 복사 <small>HTML·CSS 를 합쳐 클립보드로</small></button>
      </div>
    </div>
    <button class="btn" id="infoBtn" title="제목·저자·표지·출판사·ISBN 같은 책 정보">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" fill="currentColor" opacity=".3"/><path d="M5 19.5A1.5 1.5 0 0 1 6.5 18H19v3H6.5A1.5 1.5 0 0 1 5 19.5zM5 4.5V19.5" fill="none" stroke="currentColor" stroke-width="2"/></svg><span class="lbl-long">책 정보</span></button>
    <button class="btn icon-btn" id="menuBtn" aria-label="도움말" title="도움말" aria-expanded="false" aria-controls="menu">?</button>
  </div>
</header>

<div class="menu-wrap" id="menuWrap" hidden>
  <nav class="menu" id="menu" aria-labelledby="menuH" role="dialog" aria-modal="true">
    <div class="menu-head"><h2 id="menuH">도움말</h2><button class="x" id="menuClose" aria-label="도움말 닫기">×</button></div>
    <div class="menu-body">
      <div class="quick">
        <b>처음이라면</b>
        <ol>
          <li><b>쓰기</b>: 가운데 HTML 칸에 원고를 쓰거나 텍스트 파일을 끌어다 놓아요. 줄 맨 앞 <code>##1</code> 은 회차, <code>파일 나누기</code> 는 본문 파일 경계예요.</li>
          <li>상단 <b>책 정보</b> 에서 제목·저자·표지·출판사·ISBN 을 넣어요.</li>
          <li><b>EPUB 저장</b> 을 눌러 내려받아요.</li>
          <li>이미 있는 EPUB 을 고치려면 <b>열기</b> 로 .epub 을 고르면 <b>EPUB 편집</b> 화면에서 파일별로 열려요.</li>
        </ol>
        <span class="keys">단축키: Ctrl/⌘+O 열기 · Ctrl/⌘+S 저장 · Esc 창 닫기 · Tab 공백 2칸</span>
      </div>
      <section class="help" id="help">
        <details id="helpEpisodes">
          <summary>## 로 회차 나누기</summary>
          <div class="in">
            <p>HTML 칸에서 <b>줄 맨 앞</b>에 <code>##이름</code> 을 쓰면 그 지점에서 회차가 나뉘고, EPUB 저장 때 회차마다 한 권씩 만들어져요.</p>
<pre>##1
&lt;p&gt;첫 회 본문&lt;/p&gt;
##2 첫 만남
&lt;p&gt;둘째 회 본문&lt;/p&gt;</pre>
            <ul>
              <li>위 예시는 <code>1.epub</code>, <code>2 첫 만남.epub</code> 두 권이 되고, <code>작품제목.zip</code> 하나로 묶여 저장돼요.</li>
              <li>회차가 하나뿐이면 <code>1.epub</code> 한 파일로 저장돼요.</li>
              <li>회차 이름은 <code>##</code> 뒤부터 그 줄 끝까지예요.</li>
              <li><code>&lt;p&gt;##1&lt;/p&gt;</code> 처럼 태그 바로 뒤에 써도 되고, 텍스트 파일을 끌어다 놓아 생긴 문단 안의 <code>##1</code> 도 인식해요.</li>
              <li>문장 중간의 <code>##</code>, 링크 주소 안, <code>&lt;pre&gt;</code>·<code>&lt;code&gt;</code> 안은 회차로 보지 않아요.</li>
              <li>첫 <code>##</code> 앞에 내용이 있으면 <b>작품제목.epub</b> 으로 한 권 더 생겨요 (머리말).</li>
              <li>책 정보의 제목은 <b>작품제목 + 회차이름</b> (예: 내 소설 1)이에요.</li>
              <li>EPUB 저장 창에서 <b>회차 나누기</b> 체크를 끄면 전체가 한 권이 돼요.</li>
              <li><code>##1</code> 표시 줄은 책 본문에서 빠져요. 미리보기에는 그대로 보여요.</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>파일 끌어다 놓기 · 파일 열기</summary>
          <div class="in">
            <ul>
              <li><code>.txt</code> <code>.md</code> → 빈 줄마다 문단(<code>&lt;p&gt;</code>)으로 바꿔 HTML 칸의 커서 위치(없으면 끝)에 넣어요.</li>
              <li>완성된 <code>.html</code> 문서 → 본문은 HTML 칸, <code>&lt;style&gt;</code> 은 CSS 칸으로 나눠 넣어요.</li>
              <li><code>.css</code> → CSS 칸을 바꿔요.</li>
              <li>이미지(JPG·PNG·WebP·GIF) → EPUB 표지가 돼요.</li>
              <li>윈도우 메모장 한글 파일(EUC-KR)도 깨지지 않아요. 200KB 넘는 텍스트 파일은 넣을 수 없어요.</li>
              <li>넣은 뒤 6초 동안 <b>되돌리기</b> 버튼이 보여요.</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>EPUB 구성 · 표지</summary>
          <div class="in">
            <p>Sigil 표준 구조로 만들어서 Sigil 에서 바로 열어 편집할 수 있어요.</p>
<pre>OEBPS/content.opf · toc.ncx
OEBPS/Text/nav.xhtml · cover.xhtml · Section0001.xhtml
OEBPS/Styles/Style0001.css
OEBPS/Images/cover.jpg · image0001.png</pre>
            <ul>
              <li>표지: JPG·PNG 는 그대로, WebP·GIF 는 JPG 로 바뀌고 긴 변이 2560px 를 넘으면 줄여요. 모든 회차에 같은 표지가 들어가요.</li>
              <li>본문 이미지는 <code>data:image/…</code> 로 넣은 것만 책에 들어가요. 파일 경로·인터넷 주소 이미지는 <code>[이미지: 설명]</code> 으로 바뀌어요.</li>
              <li><code>&lt;script&gt;</code>, <code>&lt;form&gt;</code>, <code>onclick</code> 같은 것은 전자책에서 쓸 수 없어 빠져요.</li>
              <li>목차 이름은 본문의 첫 제목(h1~h3), 없으면 책 제목이에요.</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>저장 상태 · 계정</summary>
          <div class="in">
            <ul>
              <li>고치고 1초쯤 지나면 <span class="ok">계정에 저장됨</span> 으로 바뀌어요. 다른 기기에서 열어도 이어서 쓸 수 있어요.</li>
              <li>저장된 작업은 나만 볼 수 있어요. 이 페이지를 공유해도 내 작업은 보이지 않아요.</li>
              <li>제목 옆 점: 초록 = 계정에 저장됨, 노랑 = 저장 중, 주황 = 이 브라우저에만 저장됨.</li>
              <li>표지 이미지는 계정에 저장되지 않아요. EPUB 저장 때마다 넣어 주세요.</li>
            </ul>
          </div>
        </details>
        <details id="helpBk">
          <summary>EPUB 파일별 편집 (Sigil 처럼)</summary>
          <div class="in">
            <p>상단 <b>EPUB 열기</b> 를 누르거나 <code>.epub</code> 파일을 끌어다 놓으면 책을 <b>원래 폴더·파일 구조 그대로</b> 열어요.</p>
            <ul>
              <li>왼쪽 트리에서 파일을 고르면 가운데에서 바로 고칠 수 있어요. XHTML·CSS·OPF·NCX 모두 돼요. XML 이 깨진 파일은 <b>⚠</b> 로 표시돼요.</li>
              <li>오른쪽은 지금 XHTML 을 CSS·그림까지 적용해 보여 줘요. CSS 를 고치면 마지막에 본 문서에 바로 반영돼요.</li>
              <li><b>새 장 추가</b>: 지금 장 다음에 새 XHTML 을 만들고, 같은 스타일시트를 연결해 목록(manifest)과 읽는 순서(spine)에 넣어요.</li>
              <li><b>파일 추가</b>: CSS·그림·글꼴·XHTML 을 알맞은 폴더에 넣고 목록에 등록해요. 편집 중에 파일을 끌어다 놓아도 돼요.</li>
              <li><b>파일 지우기</b>: 목록·읽는 순서에서도 빼요. <b>파일 바꾸기</b>: 그림·글꼴을 다른 파일로 바꿔요. 이름과 형식은 그대로 둬요.</li>
              <li><b>책 정보</b>: 제목·저자·출판사·발행일·ISBN·언어·시리즈·키워드·저작권·소개를 <code>content.opf</code> 에 바로 넣어요. EPUB 2·3 형식에 맞춰 쓰고, 다른 메타데이터는 그대로 둬요.</li>
              <li><b>EPUB 저장</b>: 원래 파일 이름과 구조 그대로 저장해요. XML 오류가 있으면 먼저 알려 줘요.</li>
              <li>열어 둔 책은 파일별로 계정에 저장돼요. <b>편집 끝내기</b> 뒤에도 메뉴 → <b>이어서 편집</b> 으로 다른 기기에서도 이어서 고칠 수 있어요.</li>
              <li>목차(<code>toc.ncx</code>·<code>nav.xhtml</code>)도 파일로 직접 고쳐요.</li>
            </ul>
          </div>
        </details>
        <details id="helpImport">
          <summary>EPUB 불러오기</summary>
          <div class="in">
            <p>메뉴 → <b>EPUB 불러오기</b> 를 누르거나 <code>.epub</code> 파일을 화면에 끌어다 놓으면, 그 책을 여기서 고칠 수 있게 바꿔 넣어요. Sigil·calibre·다른 도구로 만든 EPUB 2·3 모두 돼요.</p>
            <ul>
              <li>본문: 책의 읽는 순서(스파인)대로 이어 붙이고, 원래 파일 경계마다 <b>파일 나누기 표시</b> 를 넣어요. 다시 저장하면 <code>Section0001.xhtml</code> … 로 똑같이 나뉘어요.</li>
              <li>CSS: 책에 있던 스타일시트를 모두 CSS 칸에 합쳐요. 글꼴 파일(<code>@font-face</code>)은 가져오지 않아요.</li>
              <li>표지·그림: 표지는 표지로, 본문 그림은 HTML 안에 넣어 둬요.</li>
              <li>목차: 원래 목차가 가리키던 곳에 <code>data-toc-level</code> 을 붙이고, 목차 이름도 그대로 가져와요.</li>
              <li>메타데이터: 제목·저자·출판사·발행일·언어·ISBN·시리즈·키워드·저작권·소개를 가져와요.</li>
              <li>책 안의 다른 파일을 가리키던 링크는 문서 안 앵커로 바뀌고, 저장할 때 맞는 파일로 다시 이어져요.</li>
              <li>불러온 직후 6초 동안 <b>되돌리기</b> 로 원래 작업으로 돌아갈 수 있어요.</li>
              <li>암호화(DRM)된 EPUB 은 불러올 수 없어요.</li>
            </ul>
          </div>
        </details>
        <details id="helpMeta">
          <summary>메타데이터 넣기</summary>
          <div class="in">
            <p>메뉴 → <b>EPUB 저장</b> 창의 <b>메타데이터</b> 를 펼쳐 넣어요. 계정에 함께 저장돼요.</p>
            <ul>
              <li><b>저자</b>: 여러 명이면 쉼표로 나눠요. 각자 <code>dc:creator</code> 로 들어가요. <b>저자 정렬용 이름</b> 은 첫 저자의 <code>file-as</code> 가 돼요.</li>
              <li><b>발행일</b>: <code>2025-02-27</code>, <code>2025-02</code>, <code>2025</code> 처럼 써요.</li>
              <li><b>ISBN</b>: 하이픈은 있어도 돼요. 확인 숫자가 맞을 때만 <code>urn:isbn:…</code> 으로 들어가요.</li>
              <li><b>언어</b>: <code>ko</code>, <code>en</code>, <code>ja</code> 같은 코드예요. 본문이 한국어인데 다른 언어로 되어 있으면 알려 줘요.</li>
              <li><b>시리즈·권 번호</b>: EPUB 3 방식과 calibre 방식으로 함께 들어가요. 회차를 나눠 여러 권으로 저장하면 권 번호가 1씩 늘어요.</li>
              <li><b>키워드</b> 는 쉼표로 나눠 <code>dc:subject</code> 로, <b>저작권 표시</b> 는 <code>dc:rights</code>, <b>책 소개</b> 는 <code>dc:description</code> 으로 들어가요.</li>
            </ul>
          </div>
        </details>
        <details id="helpSplit">
          <summary>본문 파일 나누기</summary>
          <div class="in">
            <p>한 권 안에서 장마다 본문 파일을 나누고 싶으면, HTML 칸 머리의 <b>파일 나누기 넣기</b> 를 눌러 커서 위치에 표시를 넣어요. Sigil 과 같은 표시예요.</p>
<pre>&lt;p&gt;1장 끝&lt;/p&gt;
&lt;hr class="sigil_split_marker" /&gt;
&lt;p&gt;2장 시작&lt;/p&gt;</pre>
            <ul>
              <li>표시마다 <code>Section0001.xhtml</code>, <code>Section0002.xhtml</code> … 으로 나뉘어요. 미리보기에는 점선으로 보여요.</li>
              <li><code>##</code> 회차 나누기는 <b>책을 여러 권</b>으로, 파일 나누기는 <b>한 권 안의 파일</b>을 나눠요. 함께 써도 돼요.</li>
              <li>파일을 넘어가는 링크(<code>href="#id"</code>)는 저장할 때 맞는 파일로 고쳐져요.</li>
            </ul>
          </div>
        </details>
        <details id="helpToc">
          <summary>목차 구성</summary>
          <div class="in">
            <p>결과 창의 <b>목차</b> 탭에서 EPUB 목차를 만들어요. 본문 제목(<code>&lt;h1&gt;</code>~<code>&lt;h6&gt;</code>)이 목차 항목이 돼요.</p>
<pre>&lt;h1&gt;1장 시작&lt;/h1&gt;      → 1장 시작
  &lt;h2&gt;첫 만남&lt;/h2&gt;     →   첫 만남
  &lt;h2&gt;비 오는 날&lt;/h2&gt;  →   비 오는 날
&lt;h1&gt;2장 끝&lt;/h1&gt;        → 2장 끝</pre>
            <ul>
              <li><b>넣을 제목</b>: 목차에 넣을 단계를 골라요. 처음에는 h1·h2·h3 이에요.</li>
              <li>체크를 끄면 그 항목만 목차에서 빠져요. 본문에는 그대로 있어요.</li>
              <li>이름 칸을 고치면 목차에만 바뀐 이름이 들어가요.</li>
              <li><b>← →</b> 로 들여쓰기 단계를 바꿔요. 바로 위 항목보다 두 단계 이상 깊어질 수는 없어요.</li>
              <li><b>↺</b> 는 그 항목을, <b>초기화</b> 는 목차 설정 전체를 처음 상태로 돌려요.</li>
              <li>회차를 나누면 회차마다 자기 제목들로 목차가 따로 만들어져요.</li>
              <li>제목이 하나도 없으면 목차에는 책 제목 하나만 들어가요.</li>
              <li>목차 설정도 계정에 저장돼요. 제목 글자를 고치면 그 항목의 설정은 처음 상태로 돌아가요.</li>
              <li>목차는 <code>nav.xhtml</code> 과 <code>toc.ncx</code> 에 함께 들어가고, 제목에는 <code>id="toc-1"</code> 같은 앵커가 붙어요.</li>
              <li>제목 태그가 아닌 문단도 <code>data-toc-level="1"</code> 을 붙이면 그 단계로 목차에 들어가요 (예: <code>&lt;p data-toc-level="1"&gt;0. 프롤로그&lt;/p&gt;</code>). <code>data-toc-level="0"</code> 을 붙인 제목은 목차에서 빠져요.</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>EPUB 구조 보기</summary>
          <div class="in">
            <p>상단의 <b>EPUB 구조</b> 버튼을 누르면 왼쪽에 지금 저장하면 만들어질 EPUB 의 파일 구조가 나타나요. Sigil 의 북 브라우저와 같은 모양이에요.</p>
            <ul>
              <li>HTML·CSS·제목·저자·표지·회차를 고치면 구조가 바로 다시 만들어져요.</li>
              <li>회차가 여러 개면 <code>작품제목.zip</code> 아래에 회차별 EPUB 이 나열돼요.</li>
              <li>파일을 누르면 결과 창의 <b>EPUB 파일</b> 탭에서 내용을 볼 수 있어요. XHTML 은 <b>코드</b> 와 <b>렌더링</b> 을 바꿔 가며 볼 수 있고, 이미지는 그림으로 보여요.</li>
              <li>점 색깔: 파랑 = XHTML, 보라 = CSS, 주황 = 이미지, 초록 = OPF·NCX·XML.</li>
              <li>구조 보기는 미리 보기용이에요. 파일 내용을 직접 고치려면 HTML·CSS 칸이나 EPUB 저장 창에서 고쳐요.</li>
            </ul>
          </div>
        </details>
        <details>
          <summary>키보드</summary>
          <div class="in">
            <ul>
              <li><code>Tab</code> → 공백 2칸</li>
              <li><code>Esc</code> → 메뉴·EPUB 창 닫기</li>
            </ul>
          </div>
        </details>
      </section>
    </div>
  </nav>
</div>

<main class="work" id="work">
  <aside class="side" aria-label="책과 개요">
    <button class="bookcard" id="bookCard" title="책 정보 열기">
      <span class="bc-cover" id="bcCover">EPUB</span>
      <span class="bc-text"><b id="bcTitle">제목 없음</b><span id="bcAuthor">저자 없음</span><small id="bcStats"></small></span>
    </button>
    <div class="side-h"><h2>개요</h2><span id="olSum"></span></div>
    <nav class="outline" id="outline" aria-label="회차와 제목으로 이동"></nav>
  </aside>
  <section class="editor" aria-label="원고 편집">
    <div class="ed-bar">
      <div class="etabs" role="tablist" aria-label="편집할 칸">
        <button role="tab" id="tabHtml" aria-selected="true" aria-controls="html">HTML<small id="nh"></small></button>
        <button role="tab" id="tabCss" aria-selected="false" aria-controls="css">CSS<small id="nc"></small></button>
      </div>
      <div class="ed-tools" id="edTools">
        <button class="tool" id="insEp" title="커서 위치에 회차 표시(##)를 넣어요. 회차마다 EPUB 이 따로 만들어져요">## 회차</button>
        <button class="tool" id="splitBtn" title="커서 위치에 본문 파일 나누기 표시를 넣어요">파일 나누기</button>
        <button class="tool" id="insH" title="고른 글자를 제목(h2)으로 감싸요. 제목은 목차가 돼요">제목</button>
        <button class="tool q" id="helpLink" aria-label="회차·파일 나누기 도움말" title="회차·파일 나누기 도움말">?</button>
      </div>
    </div>
    <textarea id="html" spellcheck="false" aria-label="HTML 원고" placeholder="여기에 HTML 원고를 쓰거나, 텍스트·HTML 파일을 끌어다 놓으세요.&#10;&#10;##1&#10;&lt;h2&gt;1화&lt;/h2&gt;&#10;&lt;p&gt;본문…&lt;/p&gt;"></textarea>
    <textarea id="css" spellcheck="false" aria-label="CSS 스타일" hidden></textarea>
  </section>
  <section class="view" aria-label="결과">
    <div class="tabs" role="tablist" aria-label="결과 보기">
      <button role="tab" id="tabPrev" aria-selected="true" aria-controls="stagePrev">미리보기</button>
      <button role="tab" id="tabToc" aria-selected="false" aria-controls="stageToc">목차</button>
      <button role="tab" id="tabFile" aria-selected="false" aria-controls="stageStruct">EPUB 구조</button>
      <div class="seg" id="widthSeg" role="group" aria-label="미리보기 폭">
        <button data-w="375" aria-pressed="false">모바일</button><button data-w="768" aria-pressed="false">태블릿</button><button data-w="0" aria-pressed="true">전체</button>
      </div>
      <span id="size" hidden>전체 폭</span>
    </div>
    <div class="stage" id="stagePrev" role="tabpanel" aria-labelledby="tabPrev"><iframe class="frame" id="frame" title="미리보기" sandbox></iframe></div>
    <div class="tc" id="stageToc" role="tabpanel" aria-labelledby="tabToc" hidden>
      <div class="tc-head">
        <div><b>목차 구성</b><span id="tocSum"></span></div>
        <div class="tc-lv" id="tocLv" role="group" aria-label="목차에 넣을 제목 단계">
          <span>넣을 제목</span>
          <button data-l="1">h1</button><button data-l="2">h2</button><button data-l="3">h3</button><button data-l="4">h4</button><button data-l="5">h5</button><button data-l="6">h6</button>
          <button class="tc-reset" id="tocReset" title="목차 설정을 처음 상태로">초기화</button>
        </div>
      </div>
      <div class="tc-body" id="tocBody"></div>
      <p class="tc-hint">본문 제목(h1~h6)과 data-toc-level 을 붙인 문단으로 목차를 만들어요. 체크를 끄면 빠지고, 이름을 고쳐도 본문은 그대로예요. ← → 로 단계를 바꿔요.</p>
    </div>
    <div class="struct" id="stageStruct" role="tabpanel" aria-labelledby="tabFile" hidden>
      <aside class="book" id="book" aria-label="EPUB 파일 구조">
        <div class="book-head"><b>저장될 EPUB</b><span id="bookSum"></span></div>
        <dl class="book-meta" id="bookMeta"></dl>
        <div class="tree" id="tree"></div>
      </aside>
      <div class="fv" id="stageFile">
        <div class="fv-head">
          <code id="fvPath"></code><span id="fvInfo"></span>
          <div class="seg" id="fvMode" role="group" aria-label="보는 방식" hidden>
            <button data-m="code" aria-pressed="true">코드</button><button data-m="render" aria-pressed="false">렌더링</button>
          </div>
        </div>
        <div class="fv-body" id="fvBody"><div class="fv-empty"><b>파일을 골라 주세요</b><span>왼쪽 트리에서 파일을 누르면 여기에 내용이 보여요.</span></div></div>
      </div>
    </div>
  </section>
</main>

<main class="bk-work empty" id="bkWork" hidden aria-label="EPUB 파일별 편집">
  <div class="bk-empty" id="bkEmpty">
    <div class="empty-card">
      <div class="empty-book" aria-hidden="true">EPUB</div>
      <h2>EPUB 편집</h2>
      <p>EPUB 을 원래 폴더·파일 구조 그대로 열어서 XHTML·CSS·OPF 를 하나씩 고치고, 장을 더하거나 빼고, 책 정보를 고쳐 다시 저장해요.</p>
      <button class="btn main big" id="bkEmptyOpen">EPUB 열기</button>
      <button class="btn" id="bkEmptyResume" hidden>이어서 편집 · <span id="bkEmptyName"></span></button>
      <p class="hint">.epub 파일을 이 화면에 끌어다 놓아도 돼요.</p>
    </div>
  </div>
  <aside class="bk-side" aria-label="EPUB 파일">
    <div class="book-head"><b id="bkName"></b><span id="bkSum"></span><span class="bk-sync" id="bkSync"></span></div>
    <div class="bk-acts">
      <button class="btn" id="bkAddCh" title="지금 장 다음에 새 XHTML 을 만들고 읽는 순서에 넣어요">+ 새 장</button>
      <button class="btn" id="bkAddFile" title="CSS·그림·글꼴·XHTML 파일을 책에 넣어요">+ 파일</button>
      <input type="file" id="bkAddInput" multiple hidden>
    </div>
    <div class="tree" id="bkTree"></div>
  </aside>
  <section class="bk-ed" aria-label="파일 편집">
    <div class="bk-edhead">
      <code id="bkPath"></code><span id="bkInfo"></span>
      <span class="sp"></span>
      <button class="btn" id="bkReplace" hidden>파일 바꾸기</button>
      <button class="btn" id="bkDel">파일 지우기</button>
      <input type="file" id="bkReplaceInput" hidden>
    </div>
    <p class="bk-msg" id="bkErr" role="status" hidden></p>
    <textarea id="bkText" spellcheck="false" aria-label="파일 내용"></textarea>
    <div class="bk-bin" id="bkBin" hidden></div>
  </section>
  <section class="bk-view" aria-label="미리보기">
    <div class="tabs"><button role="tab" aria-selected="true" tabindex="-1">미리보기</button><span id="bkViewPath"></span></div>
    <div class="stage"><iframe class="frame" id="bkFrame" title="EPUB 문서 미리보기" sandbox></iframe></div>
  </section>
</main>

<div class="snack" id="snack" hidden><div role="status"><span id="toast"></span><button class="undo" id="undo" hidden>되돌리기</button></div></div>

<div class="ep" id="cf" hidden>
  <div class="ep-box" role="alertdialog" aria-modal="true" aria-labelledby="cfText" style="width:min(440px,100%)">
    <p id="cfText" style="margin:0;font-size:16px;line-height:1.6;overflow-wrap:anywhere"></p>
    <div class="ep-actions"><button class="btn" id="cfNo">취소</button><button class="btn main" id="cfYes">확인</button></div>
  </div>
</div>

<div class="ep" id="bm" hidden>
  <div class="ep-box" role="dialog" aria-modal="true" aria-labelledby="bmH">
    <h2 id="bmH">책 정보</h2>
    <p class="hint" style="margin:-6px 0 0">고친 내용은 <code>content.opf</code> 의 메타데이터에 바로 들어가요 (<span id="bmVer"></span>). 다른 항목은 그대로 둬요.</p>
    <div class="ep-grid" style="padding:0">
      <label class="ep-row wide">제목<input data-bm="title" maxlength="300" autocomplete="off"></label>
      <label class="ep-row"><span>저자 <small>쉼표로 여러 명</small></span><input data-bm="author" maxlength="300" autocomplete="off"></label>
      <label class="ep-row">저자 정렬용 이름<input data-bm="authorSort" maxlength="300" autocomplete="off"></label>
      <label class="ep-row">출판사<input data-bm="publisher" maxlength="300" autocomplete="off"></label>
      <label class="ep-row"><span>발행일 <small>YYYY-MM-DD</small></span><input data-bm="date" maxlength="10" inputmode="numeric" autocomplete="off"></label>
      <label class="ep-row">ISBN<input data-bm="isbn" maxlength="20" inputmode="numeric" autocomplete="off"></label>
      <label class="ep-row">언어<input data-bm="lang" maxlength="20" list="langList" autocomplete="off"></label>
      <label class="ep-row">시리즈<input data-bm="series" maxlength="300" autocomplete="off"></label>
      <label class="ep-row">권 번호<input data-bm="seriesIndex" maxlength="8" inputmode="decimal" autocomplete="off"></label>
      <label class="ep-row wide"><span>키워드 <small>쉼표로</small></span><input data-bm="subjects" maxlength="300" autocomplete="off"></label>
      <label class="ep-row wide">저작권 표시<input data-bm="rights" maxlength="300" autocomplete="off"></label>
      <label class="ep-row wide">책 소개<textarea data-bm="description" maxlength="5000" rows="3"></textarea></label>
    </div>
    <p class="ep-msg" id="bmMsg" role="alert"></p>
    <div class="ep-actions"><button class="btn" id="bmCancel">닫기</button><button class="btn main" id="bmGo">OPF 에 적용</button></div>
  </div>
</div>

<div class="ep" id="ep" hidden>
  <div class="ep-box" role="dialog" aria-modal="true" aria-labelledby="epH">
    <h2 id="epH">책 정보 · EPUB 저장</h2>
    <label class="ep-row">제목<input id="epTitle" maxlength="200" placeholder="제목 없음" autocomplete="off"></label>
    <label class="ep-row"><span>저자 <small>여러 명이면 쉼표로</small></span><input id="epAuthor" maxlength="200" placeholder="비워 두면 넣지 않아요" autocomplete="off"></label>
    <details class="ep-more" id="epMore">
      <summary>메타데이터 <span id="epMetaSum"></span></summary>
      <div class="ep-grid">
        <label class="ep-row">출판사<input data-meta="publisher" maxlength="300" autocomplete="off"></label>
        <label class="ep-row"><span>발행일 <small>YYYY-MM-DD</small></span><input data-meta="date" maxlength="10" placeholder="2025-02-27" inputmode="numeric" autocomplete="off"></label>
        <label class="ep-row">ISBN<input data-meta="isbn" maxlength="20" placeholder="979-11-…" inputmode="numeric" autocomplete="off"></label>
        <label class="ep-row">언어<input data-meta="lang" maxlength="20" placeholder="ko" list="langList" autocomplete="off"></label>
        <label class="ep-row">시리즈<input data-meta="series" maxlength="300" placeholder="예: 홍길동전" autocomplete="off"></label>
        <label class="ep-row">권 번호<input data-meta="seriesIndex" maxlength="8" placeholder="1" inputmode="decimal" autocomplete="off"></label>
        <label class="ep-row">저자 정렬용 이름<input data-meta="authorSort" maxlength="300" placeholder="예: 홍, 길동" autocomplete="off"></label>
        <label class="ep-row"><span>키워드 <small>쉼표로</small></span><input data-meta="subjects" maxlength="300" placeholder="역사대체물" autocomplete="off"></label>
        <label class="ep-row wide">저작권 표시<input data-meta="rights" maxlength="300" placeholder="ⓒ 저자 2025" autocomplete="off"></label>
        <label class="ep-row wide">책 소개<textarea data-meta="description" maxlength="5000" rows="3"></textarea></label>
      </div>
      <p class="ep-msg" id="epMetaMsg"></p>
      <datalist id="langList"><option value="ko">한국어</option><option value="en">English</option><option value="ja">日本語</option><option value="zh-CN">中文(简体)</option><option value="zh-TW">中文(繁體)</option></datalist>
    </details>
    <div class="ep-cover">
      <div class="ep-thumb" id="epThumb">표지 없음</div>
      <div>
        <div class="btns">
          <button class="btn" id="epCoverBtn">표지 넣기</button>
          <button class="btn" id="epCoverDel" hidden>표지 빼기</button>
        </div>
        <p class="hint">JPG·PNG·WebP·GIF, 10MB 이하. 이미지를 화면에 끌어다 놓아도 돼요.</p>
      </div>
      <input type="file" id="epCoverFile" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
    </div>
    <label class="ep-split" id="epSplitRow" hidden><input type="checkbox" id="epSplit" checked><span id="epSplitText"></span></label>
    <p class="ep-list" id="epList"></p>
    <p class="ep-list">목차: <span id="epTocText"></span> · <button class="hint-btn" id="epTocBtn">목차 구성</button></p>
    <p class="ep-msg" id="epMsg" role="alert"></p>
    <div class="ep-actions"><button class="btn" id="epCancel">닫기</button><button class="btn main" id="epGo">저장</button></div>
  </div>
</div>
`;
