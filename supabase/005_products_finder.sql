alter table public.products
add column if not exists newest_ads_count integer not null default 0,
add column if not exists description text,
add column if not exists image_url text;

create index if not exists products_user_engagement_idx
on public.products (user_id, engagement desc);

create index if not exists products_user_trend_velocity_idx
on public.products (user_id, trend_velocity desc);

create index if not exists products_user_created_at_idx
on public.products (user_id, created_at desc);
