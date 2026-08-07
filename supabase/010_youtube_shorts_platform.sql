alter table public.ads
drop constraint if exists ads_platform_check;

alter table public.ads
add constraint ads_platform_check
check (platform in ('facebook', 'tiktok', 'instagram', 'youtube_shorts'));

alter table public.products
drop constraint if exists products_platform_source_check;

alter table public.products
add constraint products_platform_source_check
check (platform_source in ('facebook', 'tiktok', 'instagram', 'shopify', 'youtube_shorts'));
