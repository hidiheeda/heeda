-- 홈페이지 메일 봉투로 받은 문의를 저장합니다. Supabase SQL Editor에서 한 번만 실행합니다.
-- 저장은 백엔드가 save_inquiry 함수로만 하고, 목록은 관리자만 볼 수 있습니다.
create table public.inquiries (
  id bigint generated always as identity primary key,
  email text not null check (char_length(email) <= 254),
  subject text not null check (char_length(subject) <= 100),
  message text not null check (char_length(message) <= 5000),
  created_at timestamptz not null default now()
);

alter table public.inquiries enable row level security;
revoke all on public.inquiries from anon, authenticated;
grant select on public.inquiries to authenticated;

-- 관리자 이메일은 backend/auth/service/auth_service.py의 ADMIN_EMAIL과 같아야 합니다.
create policy "inquiries_select" on public.inquiries
  for select to authenticated
  using (auth.jwt() ->> 'email' = 'hidiheeda@gmail.com');

create or replace function public.save_inquiry(p_email text, p_subject text, p_message text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into inquiries (email, subject, message) values (p_email, p_subject, p_message);
$$;

revoke all on function public.save_inquiry(text, text, text) from public;
grant execute on function public.save_inquiry(text, text, text) to anon, authenticated;
