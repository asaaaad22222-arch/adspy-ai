update public.products
set store_url = 'manual-product-' || id::text
where store_url is null or trim(store_url) = '';

alter table public.products
alter column store_url set not null;

drop index if exists products_user_store_url_idx;

create unique index if not exists products_user_store_url_idx
on public.products (user_id, store_url);
