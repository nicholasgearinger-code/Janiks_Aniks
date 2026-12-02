-- Janiks Aniks: atomic stock reservations for new order items.
-- Run ONCE in Supabase SQL Editor after schema.sql, orders.sql and inventory.sql.
-- Existing orders are not retroactively charged against inventory.
-- A tracked product (stock_quantity is not null) loses stock when an order item
-- is inserted; a paid order retains that deduction. Cancellation/restock is idempotent.
-- Untracked products (stock_quantity null) are not decremented.
alter table public.order_items
  add column if not exists inventory_reserved boolean not null default false;

-- Only trusted server-side checkout can insert order_items (existing RLS grants).
create or replace function public.janiks_reserve_order_item()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare p record;
begin
  if new.quantity is null or new.quantity < 1 then raise exception 'Invalid order quantity'; end if;
  if new.product_id is null then raise exception 'Product must be selected from catalog'; end if;

  select id,published,available,stock_quantity,name into p
  from public.products where id=new.product_id for update;
  if not found or not p.published or not p.available then
    raise exception 'Product unavailable or sold out';
  end if;
  if p.stock_quantity is not null then
    if p.stock_quantity < new.quantity then
      raise exception 'Insufficient stock for % (remaining %)',p.name,p.stock_quantity;
    end if;
    update public.products
      set stock_quantity=stock_quantity-new.quantity
      where id=new.product_id;
    new.inventory_reserved:=true;
  else
    new.inventory_reserved:=false;
  end if;
  return new;
end;
$$;

drop trigger if exists janiks_reserve_order_item on public.order_items;
create trigger janiks_reserve_order_item
before insert on public.order_items
for each row execute function public.janiks_reserve_order_item();

-- Prevent changing an already committed sale to a different product/quantity.
create or replace function public.janiks_guard_order_item_edit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.product_id is distinct from new.product_id or
     old.quantity is distinct from new.quantity then
    raise exception 'Order products and quantities cannot be edited after creation';
  end if;
  return new;
end;
$$;
drop trigger if exists janiks_guard_order_item_edit on public.order_items;
create trigger janiks_guard_order_item_edit
before update on public.order_items
for each row execute function public.janiks_guard_order_item_edit();

-- Delete cleanup: when a failed checkout removes its order/items, stock returns.
create or replace function public.janiks_restore_deleted_order_item()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.inventory_reserved and old.product_id is not null then
    update public.products set stock_quantity=stock_quantity+old.quantity
      where id=old.product_id and stock_quantity is not null;
  end if;
  return old;
end;
$$;
drop trigger if exists janiks_restore_deleted_order_item on public.order_items;
create trigger janiks_restore_deleted_order_item
after delete on public.order_items
for each row execute function public.janiks_restore_deleted_order_item();

-- Cancelled/failed unpaid orders release held stock exactly once.
-- A PAID order stays deducted on payment confirmation; do not subtract again.
-- A paid order cancelled before pickup returns stock (review that decision if shipped).
create or replace function public.janiks_release_cancelled_order()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare line record;
begin
  if (new.fulfillment_status='cancelled' and old.fulfillment_status is distinct from 'cancelled')
     or (new.payment_status='failed' and old.payment_status is distinct from 'failed')
  then
    for line in
      select id,product_id,quantity from public.order_items
      where order_id=new.id and inventory_reserved=true
      order by product_id,id for update
    loop
      if line.product_id is not null then
        update public.products set stock_quantity=stock_quantity+line.quantity
        where id=line.product_id and stock_quantity is not null;
      end if;
      update public.order_items set inventory_reserved=false where id=line.id;
    end loop;
  end if;
  return new;
end;
$$;
drop trigger if exists janiks_release_cancelled_order on public.orders;
create trigger janiks_release_cancelled_order
after update of fulfillment_status,payment_status on public.orders
for each row execute function public.janiks_release_cancelled_order();

-- Optional, explicit cleanup of abandoned PayMongo orders only.
-- Manual GCash payments are NOT auto-expired: funds might arrive before staff verify.
-- Run with a trusted scheduled job, or manually. Idempotent via cancelled status.
create or replace function public.janiks_expire_unpaid_checkout_orders()
returns integer
language plpgsql security definer set search_path = ''
as $$
declare count_rows integer;
begin
  update public.orders set fulfillment_status='cancelled'
  where payment_provider='paymongo'
    and payment_status in ('unpaid','pending')
    and fulfillment_status='pending'
    and created_at < now() - interval '72 hours';
  get diagnostics count_rows=row_count;
  return count_rows;
end;
$$;
revoke all on function public.janiks_expire_unpaid_checkout_orders() from public,anon,authenticated;
-- To schedule PayMongo cleanup on Supabase (if pg_cron is enabled):
-- select cron.schedule('janiks-expire-paymongo-reservations','15 * * * *',
--   $$select public.janiks_expire_unpaid_checkout_orders()$$);
-- Do not schedule before verifying PayMongo payments can be reconciled;
-- a late successful payment must never be silently cancelled.
