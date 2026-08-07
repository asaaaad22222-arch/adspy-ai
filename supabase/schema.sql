create extension if not exists "pgcrypto";

create table if not exists public.ads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null check (platform in ('facebook', 'tiktok', 'instagram')),
  ad_url text not null,
  creative_type text not null check (creative_type in ('video', 'image', 'carousel')),
  advertiser text not null,
  niche text,
  engagement integer not null default 0,
  likes integer not null default 0,
  comments integer not null default 0,
  shares integer not null default 0,
  views integer not null default 0,
  winning_score integer not null default 0 check (winning_score between 0 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_name text not null,
  store_url text,
  price numeric(10, 2),
  niche text,
  platform_source text check (platform_source in ('facebook', 'tiktok', 'instagram', 'shopify')),
  engagement integer not null default 0,
  trend_velocity integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.hooks (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.ads(id) on delete cascade,
  hook_text text not null,
  hook_type text not null check (hook_type in ('curiosity', 'problem', 'fear', 'emotional', 'benefit', 'social proof', 'urgency')),
  created_at timestamptz not null default now()
);

create table if not exists public.marketing_angles (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid not null references public.ads(id) on delete cascade,
  marketing_angle text not null,
  target_audience text,
  emotion_type text,
  created_at timestamptz not null default now()
);

create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid references public.ads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  script_text text not null,
  generated_by_ai boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.ads enable row level security;
alter table public.products enable row level security;
alter table public.hooks enable row level security;
alter table public.marketing_angles enable row level security;
alter table public.scripts enable row level security;

create policy "Users can read their ads"
on public.ads for select
using (user_id = auth.uid());

create policy "Users can insert their ads"
on public.ads for insert
with check (user_id = auth.uid());

create policy "Users can update their ads"
on public.ads for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users can delete their ads"
on public.ads for delete
using (user_id = auth.uid());

create policy "Users can read their products"
on public.products for select
using (user_id = auth.uid());

create policy "Users can insert their products"
on public.products for insert
with check (user_id = auth.uid());

create policy "Users can update their products"
on public.products for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users can delete their products"
on public.products for delete
using (user_id = auth.uid());

create policy "Users can read hooks for their ads"
on public.hooks for select
using (exists (
  select 1 from public.ads
  where ads.id = hooks.ad_id and ads.user_id = auth.uid()
));

create policy "Users can insert hooks for their ads"
on public.hooks for insert
with check (exists (
  select 1 from public.ads
  where ads.id = hooks.ad_id and ads.user_id = auth.uid()
));

create policy "Users can update hooks for their ads"
on public.hooks for update
using (exists (
  select 1 from public.ads
  where ads.id = hooks.ad_id and ads.user_id = auth.uid()
))
with check (exists (
  select 1 from public.ads
  where ads.id = hooks.ad_id and ads.user_id = auth.uid()
));

create policy "Users can delete hooks for their ads"
on public.hooks for delete
using (exists (
  select 1 from public.ads
  where ads.id = hooks.ad_id and ads.user_id = auth.uid()
));

create policy "Users can read angles for their ads"
on public.marketing_angles for select
using (exists (
  select 1 from public.ads
  where ads.id = marketing_angles.ad_id and ads.user_id = auth.uid()
));

create policy "Users can insert angles for their ads"
on public.marketing_angles for insert
with check (exists (
  select 1 from public.ads
  where ads.id = marketing_angles.ad_id and ads.user_id = auth.uid()
));

create policy "Users can update angles for their ads"
on public.marketing_angles for update
using (exists (
  select 1 from public.ads
  where ads.id = marketing_angles.ad_id and ads.user_id = auth.uid()
))
with check (exists (
  select 1 from public.ads
  where ads.id = marketing_angles.ad_id and ads.user_id = auth.uid()
));

create policy "Users can delete angles for their ads"
on public.marketing_angles for delete
using (exists (
  select 1 from public.ads
  where ads.id = marketing_angles.ad_id and ads.user_id = auth.uid()
));

create policy "Users can read their scripts"
on public.scripts for select
using (
  user_id = auth.uid()
  or exists (
    select 1 from public.ads
    where ads.id = scripts.ad_id and ads.user_id = auth.uid()
  )
);

create policy "Users can insert their scripts"
on public.scripts for insert
with check (user_id = auth.uid());

create policy "Users can update their scripts"
on public.scripts for update
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users can delete their scripts"
on public.scripts for delete
using (user_id = auth.uid());
