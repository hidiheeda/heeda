-- 회원 테이블입니다. Supabase SQL Editor에서 한 번만 실행합니다.
-- 가입 신청을 하면 status가 pending으로 저장되고, 관리자가 approved로 바꿔야 로그인할 수 있습니다.
-- email과 name은 로그인 토큰에서 DB가 직접 채우므로 다른 사람 이메일로 신청할 수 없습니다.
create table public.users (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  email text not null default (auth.jwt() ->> 'email'),
  name text not null default coalesce(
    auth.jwt() -> 'user_metadata' ->> 'full_name',
    split_part(auth.jwt() ->> 'email', '@', 1)
  ),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;

-- 신청할 때는 user_id만, 관리자는 status만 쓸 수 있습니다. 스스로 승인할 수 없습니다.
revoke all on public.users from anon, authenticated;
grant select on public.users to authenticated;
grant insert (user_id) on public.users to authenticated;
grant update (status) on public.users to authenticated;

-- 관리자 이메일은 backend/auth/service/auth_service.py의 ADMIN_EMAIL과 같아야 합니다.
create policy "users_select" on public.users
  for select to authenticated
  using (user_id = auth.uid() or auth.jwt() ->> 'email' = 'hidiheeda@gmail.com');

create policy "users_insert" on public.users
  for insert to authenticated
  with check (user_id = auth.uid());

create policy "users_update" on public.users
  for update to authenticated
  using (auth.jwt() ->> 'email' = 'hidiheeda@gmail.com')
  with check (auth.jwt() ->> 'email' = 'hidiheeda@gmail.com');
