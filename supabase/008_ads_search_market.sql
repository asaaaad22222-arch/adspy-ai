alter table public.ads
add column if not exists market text not null default 'US',
add column if not exists hook_text text,
add column if not exists hook_type text,
add column if not exists target_audience text,
add column if not exists marketing_angle text,
add column if not exists emotion_type text,
add column if not exists product_name text,
add column if not exists preview_url text;

alter table public.ads
drop constraint if exists ads_hook_type_check;

alter table public.ads
add constraint ads_hook_type_check
check (
  hook_type is null
  or hook_type in (
    'curiosity',
    'problem',
    'fear',
    'emotional',
    'benefit',
    'social proof',
    'urgency',
    'desire',
    'contrarian',
    'before/after',
    'mistake'
  )
);

create index if not exists ads_user_market_idx
on public.ads (user_id, market);

create index if not exists ads_user_niche_idx
on public.ads (user_id, niche);

create index if not exists ads_user_platform_idx
on public.ads (user_id, platform);

create index if not exists ads_user_winning_score_idx
on public.ads (user_id, winning_score desc);
