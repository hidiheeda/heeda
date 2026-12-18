-- 홈페이지 문의 메일 발송 기록입니다. Supabase SQL Editor에서 한 번만 실행합니다.
-- 같은 IP에서 10분에 3통, 하루에 10통까지만 보낼 수 있게 셉니다.
-- IP는 그대로 저장하지 않고 백엔드가 만든 해시(ip_hash)만 저장합니다.
create table public.mail_logs (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index mail_logs_ip_hash_created_at_idx on public.mail_logs (ip_hash, created_at);

-- 테이블은 아무도 직접 읽거나 쓰지 못하고, 아래 함수로만 기록합니다.
alter table public.mail_logs enable row level security;
revoke all on public.mail_logs from anon, authenticated;

-- 보낼 수 있으면 기록하고 true, 횟수를 넘었으면 기록하지 않고 false를 돌려줍니다.
-- 하루가 지난 기록은 이때 함께 지웁니다.
create or replace function public.check_mail_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  -- 같은 IP의 요청이 동시에 들어와도 차례로 세도록 잠급니다.
  perform pg_advisory_xact_lock(hashtext(p_ip_hash));

  delete from mail_logs where created_at < now() - interval '1 day';

  if (select count(*) from mail_logs
      where ip_hash = p_ip_hash and created_at > now() - interval '10 minutes') >= 3
     or (select count(*) from mail_logs where ip_hash = p_ip_hash) >= 10 then
    return false;
  end if;

  insert into mail_logs (ip_hash) values (p_ip_hash);
  return true;
end;
$$;

revoke all on function public.check_mail_limit(text) from public;
grant execute on function public.check_mail_limit(text) to anon, authenticated;
