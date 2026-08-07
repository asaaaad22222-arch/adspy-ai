delete from public.products product
using public.products duplicate
where product.user_id = duplicate.user_id
  and coalesce(product.store_url, '') = coalesce(duplicate.store_url, '')
  and product.created_at < duplicate.created_at
  and product.store_url is not null;

create unique index if not exists products_user_store_url_idx
on public.products (user_id, store_url)
where store_url is not null;
