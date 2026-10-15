revoke execute on function public.consume_query_credit(uuid, int) from public, anon, authenticated;
grant execute on function public.consume_query_credit(uuid, int) to service_role;

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  question text,
  authors text[],
  kind text check (kind in ('answer','compare','not_addressed','lens')),
  response jsonb,
  starred boolean default false,
  created_at timestamptz default now()
);
create index questions_user_created_idx on public.questions(user_id, created_at desc);
create index questions_created_idx on public.questions(created_at);
grant select, update, delete on public.questions to authenticated;
grant all on public.questions to service_role;
alter table public.questions enable row level security;
create policy "Users read own questions" on public.questions for select to authenticated using (auth.uid() = user_id);
create policy "Users update own questions" on public.questions for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users delete own questions" on public.questions for delete to authenticated using (auth.uid() = user_id);

create table public.anon_usage (
  ip_hash text not null,
  usage_date date not null default current_date,
  count int not null default 0,
  primary key (ip_hash, usage_date)
);
grant all on public.anon_usage to service_role;
alter table public.anon_usage enable row level security;

create table public.pro_waitlist (
  email text primary key,
  created_at timestamptz default now()
);
grant insert on public.pro_waitlist to anon, authenticated;
grant all on public.pro_waitlist to service_role;
alter table public.pro_waitlist enable row level security;
create policy "Anyone can join waitlist" on public.pro_waitlist for insert to anon, authenticated with check (true);

-- atomic anon credit: returns true if allowed
create or replace function public.consume_anon_credit(p_ip_hash text, p_limit int)
returns boolean language plpgsql security definer set search_path = public as $$
declare c int;
begin
  insert into anon_usage(ip_hash, usage_date, count) values (p_ip_hash, current_date, 1)
  on conflict (ip_hash, usage_date) do update set count = anon_usage.count + 1
  returning count into c;
  return c <= p_limit;
end $$;
revoke execute on function public.consume_anon_credit(text, int) from public, anon, authenticated;
grant execute on function public.consume_anon_credit(text, int) to service_role;