-- 친구 채팅 테이블입니다. Supabase SQL Editor에서 한 번만 실행합니다.
-- user_id와 nickname은 로그인 토큰에서 DB가 직접 채우므로 다른 사람 이름으로 쓸 수 없습니다.
create table public.messages (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nickname text not null default split_part(auth.jwt() ->> 'email', '@', 1),
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);

alter table public.messages enable row level security;

revoke all on public.messages from anon, authenticated;
grant select on public.messages to authenticated;
grant insert (content) on public.messages to authenticated;

create policy "messages_select" on public.messages
  for select to authenticated using (true);

create policy "messages_insert" on public.messages
  for insert to authenticated with check (user_id = auth.uid());
