create table if not exists public.saved_ads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  external_ad_id text not null,
  platform text,
  niche text,
  creative_type text,
  advertiser text,
  hook_text text,
  hook_type text,
  product text,
  engagement integer,
  likes integer,
  comments integer,
  shares integer,
  views integer,
  winning_score integer check (winning_score is null or winning_score between 0 and 100),
  snapshot jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (user_id, external_ad_id)
);

alter table public.saved_ads enable row level security;

drop policy if exists "Users can read their saved ads" on public.saved_ads;
drop policy if exists "Users can insert their saved ads" on public.saved_ads;
drop policy if exists "Users can delete their saved ads" on public.saved_ads;

create policy "Users can read their saved ads"
on public.saved_ads for select
using (user_id = auth.uid());

create policy "Users can insert their saved ads"
on public.saved_ads for insert
with check (user_id = auth.uid());

create policy "Users can delete their saved ads"
on public.saved_ads for delete
using (user_id = auth.uid());

create index if not exists saved_ads_user_created_at_idx
on public.saved_ads (user_id, created_at desc);
