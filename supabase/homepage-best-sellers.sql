-- Optional setup for a factual, privacy-preserving homepage bestseller ranking.
-- Run in the Supabase SQL Editor after supabase/orders.sql.
-- Exposes only published product IDs and aggregate paid quantities, never orders or customer data.
create or replace function public.homepage_best_sellers(max_items integer default 3)
returns table(product_id uuid, units_sold bigint)
language sql
stable
security definer
set search_path = ''
as $$
 select oi.product_id, sum(oi.quantity)::bigint as units_sold
 from public.order_items oi
 join public.orders o on o.id=oi.order_id
 join public.products p on p.id=oi.product_id
 where o.payment_status='paid'
   and p.published=true
   and p.available=true
 group by oi.product_id
 order by units_sold desc, oi.product_id
 limit least(greatest(coalesce(max_items,3),1),6);
$$;
revoke all on function public.homepage_best_sellers(integer) from public;
grant execute on function public.homepage_best_sellers(integer) to anon, authenticated;
