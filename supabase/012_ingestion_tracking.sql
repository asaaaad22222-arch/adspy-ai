alter table public.ads
add column if not exists source text not null default 'manual',
add column if not exists source_ad_id text,
add column if not exists discovered_at timestamptz not null default now(),
add column if not exists raw_payload jsonb not null default '{}'::jsonb;

update public.ads
set source_ad_id = id::text
where source_ad_id is null;

alter table public.ads
alter column source_ad_id set not null;

create unique index if not exists ads_user_source_source_ad_id_idx
on public.ads (user_id, source, source_ad_id)
;

create index if not exists ads_user_discovered_at_idx
on public.ads (user_id, discovered_at desc);

create table if not exists public.import_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  source text not null,
  status text not null default 'completed' check (status in ('completed', 'failed')),
  records_received integer not null default 0,
  records_inserted integer not null default 0,
  error_message text,
  created_at timestamptz not null default now()
);

alter table public.import_jobs enable row level security;

drop policy if exists "Users can read their import jobs" on public.import_jobs;

create policy "Users can read their import jobs"
on public.import_jobs for select
using (user_id = auth.uid());
