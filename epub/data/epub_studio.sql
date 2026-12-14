-- EPUB 제작 테이블입니다. Supabase SQL Editor에서 한 번만 실행합니다.
-- user_id는 로그인 토큰에서 DB가 직접 채우고, 자기 행만 보고 고칠 수 있습니다.

-- 쓰기 화면의 원고 (사용자당 1개). data는 JSON 문자열입니다.
create table public.epub_studio_drafts (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data text not null,
  updated_at bigint not null,
  primary key (user_id)
);

alter table public.epub_studio_drafts enable row level security;

revoke all on public.epub_studio_drafts from anon, authenticated;
grant select, insert, update, delete on public.epub_studio_drafts to authenticated;

create policy "epub_studio_drafts_own" on public.epub_studio_drafts
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 쓰기 화면의 표지 그림 (사용자당 1개)
create table public.epub_studio_covers (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  media_type text not null,
  data bytea not null,
  updated_at bigint not null,
  primary key (user_id)
);

alter table public.epub_studio_covers enable row level security;

revoke all on public.epub_studio_covers from anon, authenticated;
grant select, insert, update, delete on public.epub_studio_covers to authenticated;

create policy "epub_studio_covers_own" on public.epub_studio_covers
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- EPUB 편집 화면에 열어 둔 책 (사용자당 1권). files는 JSON 문자열이고 순서가 곧 zip 순서입니다.
create table public.epub_studio_books (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  opf_path text not null,
  sel text not null default '',
  files text not null,
  updated_at bigint not null,
  primary key (user_id)
);

alter table public.epub_studio_books enable row level security;

revoke all on public.epub_studio_books from anon, authenticated;
grant select, insert, update, delete on public.epub_studio_books to authenticated;

create policy "epub_studio_books_own" on public.epub_studio_books
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 책 안의 파일 하나. 바뀐 파일만 따로 올릴 수 있게 나눠 저장합니다.
create table public.epub_studio_book_files (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  fid text not null,
  size integer not null,
  data bytea not null,
  updated_at bigint not null,
  primary key (user_id, fid)
);

alter table public.epub_studio_book_files enable row level security;

revoke all on public.epub_studio_book_files from anon, authenticated;
grant select, insert, update, delete on public.epub_studio_book_files to authenticated;

create policy "epub_studio_book_files_own" on public.epub_studio_book_files
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
