alter table public.products
add column if not exists market text not null default 'US',
add column if not exists target_audience text;

create index if not exists products_user_market_idx
on public.products (user_id, market);

create index if not exists products_user_niche_idx
on public.products (user_id, niche);

create index if not exists products_user_platform_source_idx
on public.products (user_id, platform_source);
