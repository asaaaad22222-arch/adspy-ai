-- Run after supabase/015_subscriptions.sql.
-- Enables persistent daily AI quotas for real Supabase users.

create table if not exists public.ai_usage_daily (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default current_date,
  plan text not null,
  count integer not null default 0 check (count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, usage_date)
);

alter table public.ai_usage_daily enable row level security;

drop policy if exists "Users can read their own ai usage" on public.ai_usage_daily;
create policy "Users can read their own ai usage"
on public.ai_usage_daily
for select
to authenticated
using (auth.uid() = user_id);

create or replace function public.consume_ai_quota(
  p_user_id uuid,
  p_plan text,
  p_limit integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  usage_row public.ai_usage_daily;
  remaining_count integer;
begin
  if p_limit <= 0 then
    raise exception 'AI quota limit must be positive';
  end if;

  insert into public.ai_usage_daily (user_id, usage_date, plan, count)
  values (p_user_id, current_date, p_plan, 0)
  on conflict (user_id, usage_date)
  do update set
    plan = excluded.plan,
    updated_at = now()
  returning * into usage_row;

  if usage_row.count >= p_limit then
    return jsonb_build_object(
      'allowed', false,
      'limit', p_limit,
      'remaining', 0,
      'used', usage_row.count,
      'resetAt', (current_date + interval '1 day')
    );
  end if;

  update public.ai_usage_daily
  set count = count + 1,
      plan = p_plan,
      updated_at = now()
  where id = usage_row.id
  returning * into usage_row;

  remaining_count := greatest(p_limit - usage_row.count, 0);

  return jsonb_build_object(
    'allowed', true,
    'limit', p_limit,
    'remaining', remaining_count,
    'used', usage_row.count,
    'resetAt', (current_date + interval '1 day')
  );
end;
$$;
