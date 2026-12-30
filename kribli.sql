create table if not exists public.login_log(id bigint generated always as identity primary key, phone text, name text, created_at timestamptz not null default now());
alter table public.login_log enable row level security;
drop policy if exists admin_read on public.login_log;
create policy admin_read on public.login_log for select to authenticated using (true);
create or replace function public.log_login(p_phone text) returns void language sql security definer set search_path=public as $$
  insert into login_log(phone,name) select phone, full_name from app_users
  where phone=p_phone and not exists(select 1 from login_log where phone=p_phone and created_at>now()-interval '1 minute') limit 1;
$$;
grant execute on function public.log_login(text) to anon, authenticated;
